import * as resumeService from '../services/resumeService.js';
import * as interviewModel from '../models/interviewModels.js';
import * as questionModel from '../models/questionModels.js';
import * as questionService from '../services/questionService.js';
import { BadRequestError } from 'groq-sdk';

const getStatusMessage = (status) =>
  ({
    generating: 'Generating questions in background...',
    failed: 'Question generation failed',
    ready: 'Questions ready!',
  })[status] || 'Unknown status';

export const changeQuestionStatus = async ({ interviewId, status = null }) => {
  const updated = await interviewModel.changeQuestionStatus({
    interviewId,
    status,
  });
  if (!updated) {
    throw new NotFoundError('Interview not found');
  }
  return updated;
};

export const generateQuestionsInBackground = async ({
  interviewId,
  role,
  summary,
  difficultyLevel,
}) => {
  try {
    await changeQuestionStatus({
      interviewId,
      status: 'generating',
    });

    await questionService.generateAndSaveQuestions({
      interviewId,
      role,
      summary,
      difficultyLevel,
    });

    await changeQuestionStatus({
      interviewId,
      status: 'ready',
    });
  } catch (err) {
    console.log('error in background save : ', err);
    await changeQuestionStatus({
      interviewId,
      status: 'failed',
    });
  }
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
  generateQuestionsInBackground({
    interviewId: interview.id,
    role,
    summary,
    difficultyLevel,
  });

  return interview;
};

export const startInterview = async (interviewId) => {
  const interview = await interviewModel.getInterview(interviewId);
  if (!interview) throw new BadRequestError('Interview does not exist');
  if (interview.question_status === 'pending') throw new ApiError('Interview scheduling failed');

  if (interview.question_status === 'failed') {
    generateQuestionsInBackground({
      interviewId: interview.id,
      role: interview.role,
      summary: interview.summary_snapshot,
      difficultyLevel: interview.difficulty_level,
    }).catch((err) => {
      console.log('failed to trigger question regeneration', err);
    });
  }

  const questions =
    interview.question_status === 'ready'
      ? await questionModel.listInterviewQuestions(interviewId)
      : [];

  return {
    message: getStatusMessage(interview.question_status),
    data: {
      questionStatus: interview.question_status,
      questions,
    },
  };
};
