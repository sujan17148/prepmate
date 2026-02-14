import { uploadToCloudinary } from '../cloudinary/cloudinary.js';
import * as resumeModel from '../models/resumeModels.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';
import { config } from '../config/config.js';
import fs from 'fs/promises';
import { PDFParse } from 'pdf-parse';
import { GoogleGenAI } from '@google/genai';

export const extractTextFromResume = async (filePath) => {
  const dataBuffer = await fs.readFile(filePath);
  const parser = new PDFParse({ data: dataBuffer });
  const result = await parser.getText();
  return result.text;
};

export const summarizeResume = async (rawText) => {
  try {
    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

    const prompt = `
     Extract a concise professional summary from the following resume text.
     Include skills, experience, projects, internships, and key achievements.
     Return a single paragraph under 100 words.

     Resume text:
     ${rawText}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { temperature: 0.2 },
    });

    return response?.text || rawText; // fallback to full text
  } catch (err) {
    console.warn('AI summary generation failed, returning full text as summary', err);
    return rawText; // fallback
  }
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
