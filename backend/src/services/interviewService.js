import * as resumeService from '../services/resumeService.js';
import * as interviewModel from '../models/interviewModels.js';
import * as questionService from '../services/questionService.js';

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
  const { userId, role, difficultyLevel, resumeFile, resumeId, scheduledAt } = payload;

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
    scheduledAt: scheduledAt,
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
