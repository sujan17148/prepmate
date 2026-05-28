import * as resumeService from './resume.service.js';
import * as interviewRespository from '../repository/interview.repository.js';
import * as questionService from './question.service.js';
import * as answerRespository from '../repository/answer.repository.js';
import * as interviewScoreService from './interviewScore.service.js';
import { BadRequestError, NotFoundError, ApiError } from '../utility/apiError.js';
import Groq from 'groq-sdk';
import { config } from '../config/config.js';
import type { InterviewParams, ScheduleInterviewPayload } from '../types/interview.js';
import { InterviewStatus, QuestionStatus, type Interview } from '../generated/prisma/client.js';

export interface ExplainQuestionPayload {
  questionText: string;
  answerText: string;
  role: string;
  difficultyLevel: string;
}

export const getInterviewDetails = async (interviewId: string) => {
  const interview = await interviewRespository.getInterviewById(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');

  if (interview.questionStatus === QuestionStatus.pending)
    throw new ApiError('Interview scheduling failed');

  if (interview.questionStatus === QuestionStatus.failed) {
    questionService
      .generateQuestionsInBackground(interview.id, {
        role: interview.role,
        summary: interview.contextSummary,
        difficultyLevel: interview.difficultyLevel,
        questionCount: interview.questionCount,
      })
      .catch((err) => {
        console.log('failed to trigger question regeneration', err);
      });
  }
  return interview;
};

export const getInterviewDashboard = async (userId: string) => {
  const stats = {
    total: 0,
    completed: 0,
    abandoned: 0,
    averageScore: 0,
  };
  const [summary, recentInterviews] = await Promise.all([
    interviewRespository.getInterviewSummary(userId),
    interviewRespository.listInterviews(userId, { limit: 5 }),
  ]);

  for (const row of summary) {
    const count = Number(row.count);
    stats.total += count;
    if (row.status === 'completed') stats.completed = count;
    if (row.status === 'abandoned') stats.abandoned = count;
  }
  const completedRow = summary.find((row) => row.status === 'completed');
  stats.averageScore = Number(completedRow?.averageScore ?? 0);
  return { stats, recentInterviews };
};

export const listInterviews = async (userId: string, payload: InterviewParams) => {
  const { page = 1, limit = 10 } = payload;
  const response = {
    count: 0,
    hasNext: false,
    hasPrevious: false,
    results: [] as Interview[],
  };
  const count = await interviewRespository.getInterviewCount(userId, payload);
  response.count = count;
  const interviews = await interviewRespository.listInterviews(userId, payload);
  response.results = interviews;

  response.hasPrevious = page > 1;
  response.hasNext = page * limit < count;
  return response;
};

export const scheduleInterview = async (payload: ScheduleInterviewPayload) => {
  const { role, difficultyLevel, userId, questionCount, resumeFile, resumeId, jobDescription } =
    payload;

  let summary: string | null = null;
  if (jobDescription) {
    summary = jobDescription.trim();
  }

  if (resumeFile) {
    const extension = resumeFile.originalname.split('.').pop();
    const uploadedResume = await resumeService.uploadResume(userId, {
      filePath: resumeFile.path,
      originalName: resumeFile.originalname,
      size: resumeFile.size ?? 0,
      fileType: extension!,
    });
    summary = (uploadedResume.summary as string) || uploadedResume.cleanedText;
  }

  if (resumeId) {
    const resume = await resumeService.getResumeById(resumeId);
    summary = (resume.summary as string) || resume.cleanedText;
  }

  if (!summary) throw new ApiError('Unable to determine interview context');
  const interviewPayload = {
    userId,
    role,
    difficultyLevel,
    contextSummary: JSON.stringify(summary),
    questionCount,
  };

  const interview = await interviewRespository.scheduleInterview(interviewPayload);

  //fire and forget
  questionService.generateQuestionsInBackground(interview.id, {
    role,
    summary,
    difficultyLevel,
    questionCount,
  });

  return interview;
};

export const startInterview = async (interviewId: string) => {
  const interview = await interviewRespository.getInterviewById(interviewId);
  if (!interview) throw new NotFoundError('Interview does not exist');
  if (interview.status !== 'scheduled') {
    throw new BadRequestError('Interview already started or finished');
  }
  const updatedInterview = await interviewRespository.updateInterview(interviewId, {
    status: InterviewStatus.in_progress,
    startedAt: new Date(),
  });

  return updatedInterview;
};

export const endInterview = async (interviewId: string) => {
  const interview = await interviewRespository.getInterviewById(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');

  if (interview.status !== 'in_progress') {
    throw new BadRequestError('Only in-progress interviews can be ended');
  }

  const newStatus =
    interview.answerCount === interview.questionCount
      ? InterviewStatus.completed
      : InterviewStatus.abandoned;

  const updatedInterview = await interviewRespository.updateInterview(interviewId, {
    status: newStatus,
    finishedAt: new Date(),
  });

  if (updatedInterview.status === InterviewStatus.completed) {
    interviewScoreService
      .generateInterviewScoreInBackground(interviewId)
      .catch((err) => console.error('Background score generation failed', err));
  }

  return updatedInterview;
};

export const resumeInterview = async (interviewId: string) => {
  const interview = await interviewRespository.getInterviewById(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');

  if (interview.status === InterviewStatus.completed)
    throw new BadRequestError('Completed interviewes cannot be resumed');

  if (interview.status === InterviewStatus.in_progress)
    throw new BadRequestError('Interview is already in progress');

  if (
    interview.status === InterviewStatus.scheduled ||
    interview.status === InterviewStatus.abandoned
  ) {
    const updatedInterview = await interviewRespository.updateInterview(interviewId, {
      status: InterviewStatus.in_progress,
      startedAt: new Date(),
    });
    return updatedInterview;
  }
};

export const retakeInterview = async (interviewId: string) => {
  const interview = await interviewRespository.getInterviewById(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');
  if (interview.status === InterviewStatus.in_progress)
    throw new BadRequestError('Interview is already in progress');
  if (interview.status === InterviewStatus.scheduled)
    throw new BadRequestError('Interview has not started yet');
  if (
    interview.status === InterviewStatus.completed ||
    interview.status === InterviewStatus.abandoned
  ) {
    const [, , updatedInterview] = await interviewRespository.retakeInterview(interviewId);
    if (!updatedInterview) throw new NotFoundError('Interview not found');
    return updatedInterview;
  }
};

export const generateExplanation = async (payload: ExplainQuestionPayload, maxRetries = 2) => {
  const { questionText, answerText, role, difficultyLevel } = payload;
  const prompt = `
You are a senior ${role} mentoring a junior developer.

Question: ${questionText}
Candidate Answer: ${answerText}
Level: ${difficultyLevel}

Explain the concept behind this question directly — like you're clarifying it to a teammate who just asked you on Slack. Just explain the thing itself, not how to answer the question.

Rules:
- Start directly with the concept, no meta-framing like "when answering this" or "you want to"
- Never say "you should", "you want to", "when answering this question"
- Never reference the candidate's answer or the interview context
- No bullet points, no headers, just clean prose
- Max 3-4 sentences, match technical depth to ${difficultyLevel} level
- Plain text only, no JSON, no markdown
`;

  const groq = new Groq({ apiKey: config.groqApiKey });

  for (let attempts = 0; attempts < maxRetries; attempts++) {
    try {
      const response = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 300,
        temperature: 0,
      });

      const text = response.choices[0]?.message?.content?.trim();
      if (!text) throw new ApiError('Empty response from Groq');
      if (!text || text.length < 20) throw new Error('Response too short or empty');
      return text;
    } catch (err) {
      if (err instanceof Error) console.warn(`Attempt ${attempts + 1} failed:`, err.message);
    }
  }

  console.warn('All retries failed, returning null');
  return null;
};

export const explainInterviewQuestion = async (payload: ExplainQuestionPayload) => {
  const explanation = await generateExplanation(payload);
  if (!explanation) throw new ApiError('Could not generate explanation');
  return { explanation };
};

export const deleteInterview = async (interviewId: string) => {
  const interview = await interviewRespository.deleteInterview(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');
};
