import { uploadToCloudinary } from '../cloudinary/cloudinary.js';
import * as resumeModel from '../models/resumeModels.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';
import { config } from '../config/config.js';
import fs from 'fs/promises';
import { PDFParse } from 'pdf-parse';
import { GoogleGenAI } from '@google/genai';
import { BadRequestError, NotFoundError } from '../utility/apiError.js';

export const extractTextFromResume = async (filePath) => {
  const dataBuffer = await fs.readFile(filePath);
  const parser = new PDFParse({ data: dataBuffer });
  const result = await parser.getText();
  return result.text;
};

export const summarizeResume = async (rawText) => {
  const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });
  const prompt = `
    Create very short resume snapshot. Include ALL: skills, experience, projects, achievements. No names/education/personal info.
    Format: "X yrs [roles/companies]; Skills: [list]; Projects: [tech+results]; Achievements: [metrics]"
    Resume: ${rawText}`;

  for (let retry = 0; retry < 2; retry++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { temperature: 0.05 },
      });
      const summary = response?.text?.trim();
      if (summary && summary.length > 10) {
        return summary;
      }
    } catch (err) {
      console.warn(`AI attempt ${retry + 1} failed:`, err?.message);
    }
  }
  return rawText;
};

export const getResumes = async (userId) => {
  return await resumeModel.getResumes(userId);
};

export const getResumeSummary = async (resumeId) => {
  const resume = await resumeModel.getResumeSummary(resumeId);
  if (!resume) throw new NotFoundError(`Resume with id ${resumeId} not found`);
  if (!resume.summary) throw new BadRequestError('Resume summary not available yet');
  return resume.summary;
};

export const uploadResume = async ({ userId, filePath, originalName, fileSize, fileType }) => {
  try {
    const uploadPromise = uploadToCloudinary(filePath, 'prepmate/resume');
    const extractTextPromise = extractTextFromResume(filePath);
    const [cloudinaryResult, rawText] = await Promise.all([uploadPromise, extractTextPromise]);
    const summary = await summarizeResume(rawText);
    const resumeRecord = await resumeModel.saveResume({
      userId,
      fileUrl: cloudinaryResult.url,
      publicId: cloudinaryResult.publicId,
      originalName,
      fileSize,
      fileType,
      summary,
    });
    return resumeRecord;
  } finally {
    await cleanupLocalFile(filePath);
  }
};
