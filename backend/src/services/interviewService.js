import * as resumeService from '../services/resumeService.js';
import * as interviewModel from '../models/interviewModels.js';
import * as questionService from '../services/questionService.js';
import * as answerModel from '../models/answerModels.js';
import { BadRequestError, NotFoundError } from '../utility/apiError.js';

export const getUsersInterviewSummary = async (userId) => {
  const stats = {
    total: 0,
    completed: 0,
    abandoned: 0,
    averageScore: 0,
  };
  const summary = await interviewModel.getUsersInterviewSummary(userId);
  for (const row of summary) {
    const count = Number(row.count);
    stats.total += count;
    if (row.status === 'completed') stats.completed = count;
    if (row.status === 'abandoned') stats.abandoned = count;
  }
  return stats;
};

export const scheduleInterview = async (payload) => {
  const { userId, role, difficultyLevel, resumeFile, resumeId } = payload;

  let summary;
  if (resumeFile) {
    const extension = resumeFile.originalname.split('.').pop();
    const uploadedResume = await resumeService.uploadResume({
      filePath: resumeFile.path,
      originalName: resumeFile.originalname,
      userId,
      fileSize: resumeFile.size ?? 0,
      fileType: extension,
    });
    summary = uploadedResume.summary;
  }

  if (resumeId) {
    summary = await resumeService.getResumeSummary(resumeId);
  }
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
  return interviewModel.updateStatus(interviewId, 'in_progress', { startedAt: new Date() });
};

export const endInterview = async (interviewId) => {
  const interview = await interviewModel.getInterview(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');

  if (interview.status !== 'in_progress') {
    throw new BadRequestError('Only in-progress interviews can be ended');
  }

  const newStatus =
    interview.answer_count === interview.questions_count ? 'completed' : 'abandoned';

  return await interviewModel.updateStatus(interviewId, newStatus, { finishedAt: new Date() });
};

export const resumeInterview = async (interviewId) => {
  const interview = await interviewModel.getInterview(interviewId);
  if (!interview) throw new NotFoundError('Interview not found');

  if (interview.status === 'completed')
    throw new BadRequestError('Completed interviewes cannot be resumed');

  if (interview.status === 'in_progress')
    throw new BadRequestError('Interview is already in progress');

  if (interview.status === 'scheduled' || interview.status === 'abandoned') {
    return interviewModel.updateStatus(interviewId, 'in_progress', { startedAt: new Date() });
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
    await interviewModel.resetInterview(interviewId);
    return;
  }
};
