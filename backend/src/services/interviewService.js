import * as resumeService from '../services/resumeService.js';
import * as interviewModel from '../models/interviewModels.js';
import * as questionService from '../services/questionService.js';
import * as answerModel from '../models/answerModels.js';
import * as interviewScoreService from '../services/intervewScoreService.js';
import { BadRequestError, NotFoundError } from '../utility/apiError.js';
import { ApiError } from '@google/genai';

export const getInterviewDashboard = async (userId) => {
  const payload = {
    limit: 5,
    page: 1,
    userId,
  };
  const stats = {
    total: 0,
    completed: 0,
    abandoned: 0,
    averageScore: 0,
  };
  const [summary, recentInterviews] = await Promise.all([
    interviewModel.getInterviewSummary(userId),
    interviewModel.listInterviews(payload),
  ]);
  for (const row of summary) {
    const count = Number(row.count);
    stats.total += count;
    if (row.status === 'completed') stats.completed = count;
    if (row.status === 'abandoned') stats.abandoned = count;
  }
  return { stats, recentInterviews };
};

export const listInterviews = async (payload) => {
  const { userId, page = 1, limit = 25 } = payload;
  const response = {
    count: 0,
    hasNext: false,
    hasPrevious: false,
    results: [],
  };
  const count = await interviewModel.getInterviewCount(payload);
  response.count = count;
  const interviews = await interviewModel.listInterviews(payload);
  response.results = interviews;

  response.hasPrevious = page > 1;
  response.hasNext = page * limit < count;
  return response;
};

export const scheduleInterview = async (payload) => {
  const { userId, role, difficultyLevel, resumeFile, resumeId, jobDescription } = payload;

  let summary;
  if (jobDescription) {
    summary = jobDescription.trim();
  }

  if (resumeFile) {
    const extension = resumeFile.originalname.split('.').pop();
    const uploadedResume = await resumeService.uploadResume({
      filePath: resumeFile.path,
      originalName: resumeFile.originalname,
      userId,
      fileSize: resumeFile.size ?? 0,
      fileType: extension,
    });
    summary = uploadedResume.summary || uploadedResume.cleaned_text;
  }

  if (resumeId) {
    const resume = await resumeService.getResumeById(resumeId);
    summary = resume.summary || resume.cleaned_text;
  }

  if (!summary) throw new ApiError('Unable to determine interview context');
  const interviewPayload = {
    userId,
    role,
    difficultyLevel,
    summary,
  };

  const interview = await interviewModel.scheduleInterview(interviewPayload);

  //fire and forget
  questionService.generateQuestionsInBackground({
    interviewId: interview.id,
    role,
    summary,
    difficultyLevel,
  });

  return interview;
};

export const startInterview = async (interviewId) => {
  const interview = await interviewModel.getInterview(interviewId);
  if (!interview) throw new NotFoundError('Interview does not exist');
  if (interview.status !== 'scheduled') {
    throw new BadRequestError('Interview already started or finished');
  }
  const updatedInterview = await interviewModel.updateStatus(interviewId, 'in_progress', {
    startedAt: new Date(),
  });
  return updatedInterview;
};

export const endInterview = async (interviewId) => {
  const interview = await interviewModel.getInterview(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');

  if (interview.status !== 'in_progress') {
    throw new BadRequestError('Only in-progress interviews can be ended');
  }

  const newStatus =
    interview.answer_count === interview.questions_count ? 'completed' : 'abandoned';

  const updatedInterview = await interviewModel.updateStatus(interviewId, newStatus, {
    finishedAt: new Date(),
  });

  if (updatedInterview.status === 'completed') {
    interviewScoreService
      .generateInterviewScoreInBackground(interviewId)
      .catch((err) => console.error('Background score generation failed', err));
  }

  return updatedInterview;
};

export const resumeInterview = async (interviewId) => {
  const interview = await interviewModel.getInterview(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');

  if (interview.status === 'completed')
    throw new BadRequestError('Completed interviewes cannot be resumed');

  if (interview.status === 'in_progress')
    throw new BadRequestError('Interview is already in progress');

  if (interview.status === 'scheduled' || interview.status === 'abandoned') {
    const updatedInterview = await interviewModel.updateStatus(interviewId, 'in_progress', {
      startedAt: new Date(),
    });
    return updatedInterview;
  }
};

export const retakeInterview = async (interviewId) => {
  const interview = await interviewModel.getInterview(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');
  if (interview.status === 'in_progress')
    throw new BadRequestError('Interview is already in progress');
  if (interview.status === 'scheduled') throw new BadRequestError('Interview has not started yet');
  if (interview.status === 'completed' || interview.status === 'abandoned') {
    await answerModel.deleteAnswers(interviewId);
    const updatedInterview = await interviewModel.resetInterview(interviewId);
    return updatedInterview;
  }
};

export const pingInterview = async (interviewId) => {
  const interview = await interviewModel.getInterview(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');
  if (interview.status !== 'in_progress')
    throw new BadRequestError(`Can't ping interview that is not in progress`);
  await interviewModel.pingInterview(interviewId);
};

export const deleteInterview = async (interviewId) => {
  const interview = await interviewModel.deleteInterview(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');
};
