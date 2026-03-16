import { BadRequestError, UnauthorizedError } from '../utility/apiError.js';
import { asyncHandler } from '../utility/asyncHandler.js';
import * as resumeService from '../services/resume.service.js';
import * as resumeModels from '../models/resumeModels.js';

const prompt = `Analyze JD and resume. Output ONLY this JSON:
{
  "overall_match":1-10,
  "scores":{"ats":1-10,"shortlist":0-100,"competitive":1-10},
  "matching_keywords":[{"keyword":"str","strength":"strong|partial|weak"}],
  "missing_keywords":[{"keyword":"str","priority":"required|preferred"}],
  "feedback":["3-5 bullets"],
  "enhancements":[{"original":"resume phrase","replacement":"improved"}],
  "next_steps":["3 actions"]
}

Rules: required=JD 2+ mentions, strong=evidence+context, use actual resume phrases.

JD: {job_description}
Resume: {resume_text}`;

export const saveResume = asyncHandler(async (req, res) => {
  const file = req.file;
  const userId = req.user.id;
  if (!userId) throw new UnauthorizedError('Unauthorized request');
  if (!file) throw new BadRequestError('No file uploaded');

  const extension = file.originalname.split('.').pop();
  const uploadedResume = await resumeService.uploadResume({
    filePath: file.path,
    originalName: file.originalname,
    userId,
    fileSize: file.size ?? 0,
    fileType: extension,
  });
  res.status(201).json({
    message: 'Resume uploaded successfully',
    data: uploadedResume,
  });
});

export const listResumes = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  if (!userId) throw new UnauthorizedError('Unauthorized request');
  const resumes = await resumeModels.listResumes(userId);
  return res.status(200).json({ message: 'Resumes fetched successfully', data: resumes });
});

export const analyseResumeSkillGap = asyncHandler(async (req, res) => {
  const resume = req?.file;
  const { jobDescription, resumeId } = req.body;
  const userId = req.user.id;

  if (!userId) throw new UnauthorizedError('Unauthorized request');
  if (!jobDescription?.trim()) throw new BadRequestError('Job description is required');
  if (!resume && !resumeId)
    throw new BadRequestError('Resume required (upload or select existing)');

  const analysisResult = await resumeService.analyseResumeSkillGap({
    userId,
    jobDescription: jobDescription.trim(),
    resumeId,
    resume,
  });

  return res.status(200).json({
    message: 'Skill gap analysis completed successfully',
    data: analysisResult,
  });
});
