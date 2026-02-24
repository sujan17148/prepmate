import { config } from '../config/config.js';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs/promises';
import { PDFParse } from 'pdf-parse';

export const extractTextFromResume = async (filePath) => {
  const dataBuffer = await fs.readFile(filePath);
  const parser = new PDFParse({ data: dataBuffer });
  const result = await parser.getText();
  return result.text;
};

export const cleanRawText = (raw) => {
  if (!raw || typeof raw !== 'string') return '';

  return raw
    .replace(/\u2019/g, "'")
    .replace(/[\u2013\u2014\u2010]/g, '-')
    .replace(/[\u2022\u2023\u25E6\u2043\u2219●]/g, '•')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\u00A0/g, ' ')
    .replace(/\t/g, ' ')

    .replace(/--\s*\d+\s*of\s*\d+\s*--/gi, '')
    .replace(/page\s+\d+\s*(of\s*\d+)?/gi, '')
    .replace(/curriculum vitae/gi, '')
    .replace(/^resume\s*$/gim, '')

    .replace(/\b([A-Z])\s(?=[A-Z]\b)/g, '$1')

    .replace(/([a-zA-Z0-9._%+\-]+)\n(@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/g, '$1$2')
    .replace(/([a-zA-Z0-9._%+\-]+)@\s*\n\s*([a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/g, '$1@$2')

    .replace(/^\s*[|•\-_=]{2,}\s*$/gm, '')

    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

export const summarizeResume = async (cleanedText) => {
  const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });
  const prompt = `
    Create very short resume snapshot. Include ALL: skills, experience, projects, achievements. No names/education/personal info.
    Format: "X yrs [roles/companies]; Skills: [list]; Projects: [tech+results]; Achievements: [metrics]"
    Resume: ${cleanedText}`;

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

export const parseResume = async (filePath) => {
  const rawText = await extractTextFromResume(filePath);
  const cleaned = cleanRawText(rawText);
  return await summarizeResume(cleaned);
};
