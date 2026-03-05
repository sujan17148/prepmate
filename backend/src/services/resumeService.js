import { uploadToCloudinary } from '../cloudinary/cloudinary.js';
import * as resumeModel from '../models/resumeModels.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';
import { NotFoundError, ApiError } from '../utility/apiError.js';
import Groq from 'groq-sdk';
import { parseResume, summarizeResume } from './resumeParseService.js';
import { config } from '../config/config.js';

export const getResumes = async (userId) => {
  return await resumeModel.getResumes(userId);
};

export const getResumeById = async (resumeId) => {
  const resume = await resumeModel.getResumeById(resumeId);
  if (!resume) throw new NotFoundError('Resume does not exist');
  return resume;
};

export const uploadResume = async ({ userId, filePath, originalName, fileSize, fileType }) => {
  try {
    const cleanedText = await parseResume(filePath);
    const uploadPromise = uploadToCloudinary(filePath, 'prepmate/resume');
    const resumeSummaryPromise = summarizeResume(cleanedText);
    const [cloudinaryResult, summary] = await Promise.all([uploadPromise, resumeSummaryPromise]);
    const resumeRecord = await resumeModel.saveResume({
      userId,
      fileUrl: cloudinaryResult.url,
      publicId: cloudinaryResult.publicId,
      originalName,
      fileSize,
      fileType,
      cleanedText,
      summary,
    });
    return resumeRecord;
  } finally {
    await cleanupLocalFile(filePath);
  }
};

const checkSkillGapNormalization = (data) => {
  if (!data || typeof data !== 'object') {
    throw new ApiError('Invalid AI response: missing JSON object');
  }

  if (data.overall_match === undefined || typeof data.overall_match !== 'number') {
    throw new ApiError('Missing or invalid overall_match score');
  }

  if (!data.scores || typeof data.scores !== 'object') {
    throw new ApiError('Missing or invalid scores object');
  }

  if (!Array.isArray(data.matching_keywords)) {
    throw new ApiError('Missing or invalid matching_keywords array');
  }

  if (!Array.isArray(data.missing_keywords)) {
    throw new ApiError('Missing or invalid missing_keywords array');
  }

  if (
    data.matching_keywords?.some((k) => k.keyword === 'str') ||
    data.missing_keywords?.some((k) => k.keyword === 'str')
  ) {
    throw new ApiError('AI returned placeholder data');
  }

  return {
    overall_match: Math.max(1, Math.min(10, Math.round(Number(data.overall_match)))),
    scores: {
      ats_score: Math.max(
        1,
        Math.min(10, Number(data.scores.ats) ?? Number(data.scores.ats_score)),
      ),
      shortlist_probability: Math.max(
        0,
        Math.min(10, Number(data.scores.shortlist) ?? Number(data.scores.shortlist_probability)),
      ),
      competitive_score: Math.max(
        1,
        Math.min(10, Number(data.scores.competitive) ?? Number(data.scores.competitive_score)),
      ),
    },
    matching_keywords: data.matching_keywords
      .filter((k) => k?.keyword && ['strong', 'partial', 'weak'].includes(k.strength))
      .slice(0, 10),
    missing_keywords: (data.missing_keywords || [])
      .filter((k) => k?.keyword && ['required', 'preferred'].includes(k.priority))
      .slice(0, 10),
    feedback: (data.feedback || [])
      .slice(0, 3)
      .map((f) => String(f).trim())
      .filter(Boolean),
    enhancements: (data.enhancements || [])
      .slice(0, 5)
      .map((e) => ({
        original: String(e?.original || '').trim(),
        replacement: String(e?.replacement || '').trim(),
      }))
      .filter((e) => e.original && e.replacement),
    next_steps: (data.next_steps || [])
      .slice(0, 3)
      .map((s) => String(s).trim())
      .filter(Boolean),
  };
};

export const generateSkillGapAnalysis = async (payload, maxRetries = 1) => {
  const { jobDescription, resumeText } = payload;

  const groq = new Groq({ apiKey: config.groqApiKey });

  const prompt = `CRITICAL: NO "str" placeholders! Use REAL JD/resume keywords ONLY.

{
  "overall_match":1-10,
  "scores":{"ats":1-10,"shortlist":1-10,"competitive":1-10},
  "matching_keywords":[{"keyword":"React","strength":"strong|partial|weak"}],
  "missing_keywords":[{"keyword":"Redux Toolkit","priority":"required|preferred"}],
  "feedback":["MAX 3 actionable gaps"],
  "enhancements":[{"original":"EXACT resume text","replacement":"JD-optimized"}],
  "next_steps":["MAX 3 specific actions"]
}

Rules:
1. required=JD "Required Skills" (2+ mentions), preferred="Preferred Skills"
2. strong=resume evidence+context, partial=mentioned, weak=just named  
3. Copy EXACT resume phrases → enhance with JD keywords
4. NO hallucinated skills - ONLY JD text + resume text

JD: ${jobDescription}
Resume: ${resumeText}`;

  for (let attempts = 0; attempts < maxRetries; attempts++) {
    try {
      const response = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1200,
        temperature: 0.1,
      });

      let text = response.choices[0].message.content.trim();

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) continue;

      const skillGapData = JSON.parse(jsonMatch[0]);

      const normalizedData = checkSkillGapNormalization(skillGapData);
      return normalizedData;
    } catch (err) {
      console.warn(`Skill gap analysis attempt ${attempts + 1} failed:`, err.message);
    }
  }

  console.warn('All skill gap analysis retries failed');
  return null;
};

export const analyseResumeSkillGap = async ({
  userId,
  jobDescription,
  resumeId = null,
  resume = null,
}) => {
  let resumeText;
  if (resumeId) {
    const existingResume = await getResumeById(resumeId);
    resumeText = existingResume.cleaned_text.trim();
  }
  if (resume) {
    const extension = resume.originalname.split('.').pop();
    const uploadedResume = await uploadResume({
      filePath: resume.path,
      originalName: resume.originalname,
      userId,
      fileSize: resume.size ?? 0,
      fileType: extension,
    });
    if (!uploadedResume?.cleaned_text) {
      throw new ApiError('Resume parsing failed - no text extracted');
    }
    resumeText = uploadedResume.cleaned_text.trim();
  }

  if (!resumeText) {
    throw new ApiError('Resume text extraction failed');
  }
  const analysedSkillGap = await generateSkillGapAnalysis({ jobDescription, resumeText });

  if (!analysedSkillGap) {
    throw new ApiError('Skill gap analysis failed - AI processing error');
  }

  return analysedSkillGap;
};
