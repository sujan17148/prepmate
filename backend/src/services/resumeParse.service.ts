import { config } from '../config/config.js';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs/promises';
import Groq from 'groq-sdk';
import { PDFParse } from 'pdf-parse';
import { ApiError } from '../utility/apiError.js';
import type { ResumeSummary } from '../types/resume.js';

export const normalizeResumeSnapshot = (data: ResumeSummary): ResumeSummary => {
  const MAXSKILLS = 15;

  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: not an object');
  }

  const normalized: ResumeSummary = {
    primaryRole: String(data.primaryRole || '').trim(),
    totalYearsOfExperience: Math.max(0, Number(data.totalYearsOfExperience) || 0),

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

  const issues = [];

  if (!normalized.primaryRole) {
    issues.push('missing primaryRole');
  }

  if (normalized.skills.length < 3) {
    issues.push(`too few skills (${normalized.skills.length}), minimum 3 required`);
  }

  if (normalized.projects.length === 0) {
    issues.push('missing projects');
  }

  if (issues.length > 0) {
    throw new ApiError(`Resume snapshot failed quality check: ${issues.join(', ')}`, 500);
  }

  return normalized;
};

export const extractTextFromResume = async (filePath: string) => {
  const dataBuffer = await fs.readFile(filePath);
  const parser = new PDFParse({ data: dataBuffer });
  const result = await parser.getText();
  return result.text;
};

export const cleanRawText = (raw: string) => {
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

export const removePII = (text: string) => {
  if (!text || typeof text !== 'string') return '';

  return text
    .replace(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g, '[EMAIL]')
    .replace(/(\+?\d{1,3}[\s\-]?)?\(?\d{2,4}\)?[\s\-]?\d{3,4}[\s\-]?\d{3,4}/g, '[PHONE]')
    .replace(/https?:\/\/[^\s]+/g, '[URL]')
    .replace(/www\.[^\s]+/g, '[URL]')
    .replace(/(linkedin\.com|github\.com)\/[^\s]+/g, '[URL]')
    .trim();
};

export const buildResumePrompt = (cleanedText: string) => `
Extract a structured resume snapshot.

Return ONLY valid JSON in this schema:

{
  "primaryRole": "string",
  "totalExperienceYears": number,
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
- Return JSON only, no markdown, no backticks

Resume:
${cleanedText}
`;

export const generateWithGemini = async (cleanedText: string) => {
  const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });

  for (let retry = 0; retry < 2; retry++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: buildResumePrompt(cleanedText),
        config: { temperature: 0.05 },
      });

      const text = response?.text;
      if (!text) throw new Error('Empty response from Gemini');
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) continue;

      const summary = JSON.parse(jsonMatch[0]);
      return normalizeResumeSnapshot(summary);
    } catch (err) {
      if (err instanceof Error) console.warn(`Gemini attempt ${retry + 1} failed:`, err?.message);
    }
  }

  return null;
};

export const generateWithGroq = async (cleanedText: string) => {
  const groq = new Groq({ apiKey: config.groqApiKey });

  for (let retry = 0; retry < 1; retry++) {
    try {
      const response = await groq.chat.completions.create({
        model: 'qwen/qwen3-32b',
        messages: [{ role: 'user', content: buildResumePrompt(cleanedText) }],
        max_tokens: 1500,
        temperature: 0.1,
      });

      const text = response.choices[0]?.message?.content?.trim();
      if (!text) throw new Error('Empty response from Groq');
      const cleaned = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (!jsonMatch) continue;
      const summary = JSON.parse(jsonMatch[0]);
      return normalizeResumeSnapshot(summary);
    } catch (err) {
      if (err instanceof Error) console.warn(`Groq attempt ${retry + 1} failed:`, err?.message);
    }
  }

  return null;
};

export const summarizeResume = async (cleanedText: string) => {
  const geminiResult = await generateWithGemini(cleanedText);
  if (geminiResult) return geminiResult;

  console.warn('Gemini failed twice, falling back to Groq...');
  const groqResult = await generateWithGroq(cleanedText);
  if (groqResult) return groqResult;

  console.error('Both Gemini and Groq failed');
  return null;
};

export const parseResume = async (filePath: string) => {
  const rawText = await extractTextFromResume(filePath);
  const cleanedText = cleanRawText(rawText);
  return cleanedText;
};
