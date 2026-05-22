import { config } from '../config/config.js';
import Groq from 'groq-sdk';
import * as questionRepository from '../repository/question.repository.js';
import * as interviewRepository from '../repository/interview.repository.js';
import {
  ApiError,
  BadRequestError,
  NotFoundError,
  UnprocessableError,
} from '../utility/apiError.js';
import { QuestionStatus } from '../generated/prisma/enums.js';
import type { ResumeSummary } from '../types/resume.js';
import { getResumeSummary } from '../repository/resume.repository.js';
import { parseResumeSummary } from '../zodSchema/resume.schema.js';

export interface GenerateQuestionsPayload {
  summary: string | ResumeSummary;
  role: string;
  difficultyLevel: string;
  questionCount: number;
}

const getStatusMessage = (status: QuestionStatus): string =>
  ({
    generating: 'Generating questions in background...',
    failed: 'Question generation failed',
    ready: 'Questions ready!',
    pending: 'Questions not yet generated',
  })[status] || 'Unknown status';

export const changeQuestionStatus = async (interviewId: string, questionStatus: QuestionStatus) => {
  const updated = await interviewRepository.updateInterivew(interviewId, { questionStatus });
  if (!updated) {
    throw new NotFoundError('Interview not found');
  }
  return updated;
};

export const generateQuestions = async (payload: GenerateQuestionsPayload, maxRetries = 2) => {
  const { summary, role, difficultyLevel, questionCount } = payload;
  const groq = new Groq({ apiKey: config.groqApiKey });
  const prompt = `
You are generating interview questions for a verbal interview system.

CONTEXT (use in priority order):
1. Resume summary or job description (if provided)
2. Role
3. Difficulty level

Role: ${role}
Difficulty: ${difficultyLevel}
Context text:
${summary}

QUESTION DISTRIBUTION (by difficulty):
- Easy: ~80% theory, ~20% project-based, ~0% experience
- Medium: ~55% theory, ~30% project-based, ~15% experience
- Hard: ~35% theory, ~35% project-based, ~30% experience

RULES (MANDATORY):
- Generate EXACTLY ${questionCount} questions
- Questions must be verbal (no coding or writing code)
- Use ONLY the provided context; do not invent experience
- Skip categories if context is missing
- DO NOT explain your reasoning
- DO NOT include headings, markdown, or commentary
- DO NOT include any text before or after the JSON

OUTPUT FORMAT (STRICT):
Return ONLY a valid JSON array.
Each item must match exactly:
{"question":"<text>"}

VALID OUTPUT EXAMPLE:
[
  {"question":"Question 1"},
  {"question":"Question 2"}
]

INVALID OUTPUT (DO NOT DO THIS):
- Explanations
- Bullet points
- Headings like "Theory"
- Markdown
- Any text outside JSON

If you cannot comply, return an empty JSON array: []
`;
  for (let attempts = 0; attempts < maxRetries; attempts++) {
    try {
      const response = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 700,
        temperature: 0,
      });

      let text = response.choices[0]?.message?.content?.trim();
      if (!text) throw new ApiError('Empty response from Groq');
      const jsonMatch = text.match(/\[[\s\S]*?\]/);
      if (jsonMatch) text = jsonMatch[0];
      const rawQuestions = JSON.parse(text);
      if (!Array.isArray(rawQuestions)) return [];
      return rawQuestions
        .filter((q) => q.question && typeof q.question === 'string')
        .map((q) => ({ question: q.question.trim() }));
    } catch (err) {
      if (err instanceof Error) console.warn(`Attempt ${attempts + 1} failed:`, err.message);
    }
  }
  console.warn('All retries failed, returning empty');
  return [];
};

export const generateAndSaveQuestions = async (
  interviewId: string,
  payload: GenerateQuestionsPayload,
) => {
  const { role, summary, difficultyLevel, questionCount } = payload;
  let rawQuestions = await generateQuestions({ role, summary, difficultyLevel, questionCount });
  if (!rawQuestions.length) {
    throw new ApiError('AI question generation failed: No questions returned');
  }
  const finalQuestions = rawQuestions
    .filter((q) => q.question && typeof q.question === 'string')
    .map((q) => ({ question: q.question.trim() }))
    .slice(0, questionCount);

  const questionPayloads: questionRepository.CreateInterviewQuestionPayload[] = finalQuestions.map(
    (q, idx) => ({
      interviewId,
      questionText: q.question,
      questionOrder: idx + 1,
    }),
  );

  await questionRepository.intertManyQuestions(questionPayloads);
  await interviewRepository.updateInterivew(interviewId, {
    questionCount: finalQuestions.length,
  });
};

export const generateQuestionsInBackground = async (
  interviewId: string,
  { role, summary, difficultyLevel, questionCount }: GenerateQuestionsPayload,
) => {
  try {
    await interviewRepository.updateInterivew(interviewId, {
      questionStatus: QuestionStatus.generating,
    });

    await generateAndSaveQuestions(interviewId, {
      role,
      summary,
      difficultyLevel,
      questionCount,
    });
    await interviewRepository.updateInterivew(interviewId, {
      questionStatus: QuestionStatus.ready,
    });
  } catch (err) {
    console.log('error in background save : ', err);
    await interviewRepository.updateInterivew(interviewId, {
      questionStatus: QuestionStatus.failed,
    });
  }
};

export const getQuestions = async (interviewId: string) => {
  const interview = await interviewRepository.getInterviewById(interviewId);
  if (!interview) throw new BadRequestError('Interview does not exist');
  if (interview.questionStatus === QuestionStatus.pending)
    throw new ApiError('Interview scheduling failed');

  if (!interview.jobDescription && !interview.resumeId) {
    await interviewRepository.deleteInterview(interviewId);
    throw new UnprocessableError('Interview data is incomplete. Please reschedule.');
  }

  let summary: string | ResumeSummary | null = null;
  if (interview.jobDescription) {
    summary = interview.jobDescription.trim();
  } else if (interview.resumeId) {
    const raw = await getResumeSummary(interview.resumeId);
    if (!raw) throw new NotFoundError('Resume not found');
    summary = parseResumeSummary(raw.summary);
  }

  if (!summary) throw new UnprocessableError('Interview data is incomplete. Please reschedule.');

  if (interview.questionStatus === QuestionStatus.failed) {
    generateQuestionsInBackground(interview.id, {
      role: interview.role,
      summary,
      difficultyLevel: interview.difficultyLevel,
      questionCount: interview.questionCount,
    }).catch((err) => {
      console.log('failed to trigger question regeneration', err);
    });
  }

  const questions =
    interview.questionStatus === QuestionStatus.ready
      ? await questionRepository.listInterviewQuestions(interviewId)
      : [];

  return {
    message: getStatusMessage(interview.questionStatus),
    data: {
      interview,
      questions,
    },
  };
};
