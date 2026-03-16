import { config } from '../config/config.js';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs/promises';
import { PDFParse } from 'pdf-parse';

export const normalizeResumeSnapshot = (data) => {
  const MAXSKILLS = 15;
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: not an object');
  }

  const normalized = {
    primary_role: String(data.primary_role || '').trim(),
    total_experience_years: Math.max(0, Number(data.total_experience_years) || 0),

    skills: Array.isArray(data.skills)
      ? data.skills
          .slice(0, MAXSKILLS)
          .map((s) => String(s).trim())
          .filter(Boolean)
      : [],

    experience: Array.isArray(data.experience)
      ? data.experience.slice(0, 2).map((exp) => ({
          company: String(exp?.company || '').trim(),
          role: String(exp?.role || '').trim(),
          duration: String(exp?.duration || '').trim(),
          tech: Array.isArray(exp?.tech)
            ? exp.tech.map((t) => String(t).trim()).filter(Boolean)
            : [],
        }))
      : [],

    projects: Array.isArray(data.projects)
      ? data.projects.slice(0, 2).map((proj) => ({
          name: String(proj?.name || '').trim(),
          tech: Array.isArray(proj?.tech)
            ? proj.tech.map((t) => String(t).trim()).filter(Boolean)
            : [],
          outcome: String(proj?.outcome || '').trim(),
        }))
      : [],

    achievements: Array.isArray(data.achievements)
      ? data.achievements
          .slice(0, 2)
          .map((a) => String(a).trim())
          .filter(Boolean)
      : [],
  };

  return normalized;
};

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
Extract a structured resume snapshot.

Return ONLY valid JSON in this schema:

{
  "primary_role": "string",
  "total_experience_years": number,
  "skills": ["string"],
  "experience": [
    {
      "company": "string",
      "role": "string",
      "duration": "string",
      "tech": ["string"]
    }
  ],
  "projects": [
    {
      "name": "string",
      "tech": ["string"],
      "outcome": "string"
    }
  ],
  "achievements": ["string"]
}

RULES:
- Remove all personal info (name, email, phone, education, location)
- skills: max(15)
- experience: top 2 roles only
- projects: top 2 only
- achievements: top 2 only
- tech fields must be arrays
- If missing return []
- Do not add fields
- Return JSON only

Resume:
${cleanedText}
`;
  for (let retry = 0; retry < 2; retry++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { temperature: 0.05 },
      });
      const text = response?.text;

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) continue;
      const summary = JSON.parse(jsonMatch[0]);
      const normalizedSummary = normalizeResumeSnapshot(summary);
      return normalizedSummary;
    } catch (err) {
      console.warn(`AI attempt ${retry + 1} failed:`, err?.message);
    }
  }
  return null;
};

export const parseResume = async (filePath) => {
  const rawText = await extractTextFromResume(filePath);
  const cleanedText = cleanRawText(rawText);
  return cleanedText;
};
