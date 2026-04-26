import { uploadToCloudinary } from '../cloudinary/cloudinary.js';
import * as resumeRespository from '../repository/resume.repository.js';
import * as userRepository from '../repository/user.repository.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';
import { NotFoundError, ApiError } from '../utility/apiError.js';
import Groq from 'groq-sdk';
import { parseResume, summarizeResume } from './resumeParse.service.js';
import { config } from '../config/config.js';
import {
  calculateOverallMatch,
  extractSkills,
  getResumeSkills,
  normalizeJobDescription,
  SKILLS_LIBRARY,
} from '../utility/skills.js';

export const getResumes = async (userId) => {
  return await resumeRespository.getResumes(userId);
};

export const getResumeById = async (resumeId) => {
  const resume = await resumeRespository.getResumeById(resumeId);
  if (!resume) throw new NotFoundError('Resume does not exist');
  return resume;
};

export const uploadResume = async ({ userId, filePath, originalName, fileSize, fileType }) => {
  try {
    const cleanedText = await parseResume(filePath);
    const uploadPromise = uploadToCloudinary(filePath, 'prepmate/resume');
    const resumeSummaryPromise = summarizeResume(cleanedText);
    const [cloudinaryResult, summary] = await Promise.all([uploadPromise, resumeSummaryPromise]);

    if (!summary) throw new ApiError('Resume summary extraction failed');

    const resumeRecord = await resumeRespository.saveResume({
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

const normalizeSkillEnrichment = (data) => {
  if (!data || typeof data !== 'object') {
    throw new ApiError('Invalid AI response: missing JSON object');
  }

  return {
    matchingKeywords: (data.matchingKeywords || [])
      .filter((k) => k?.keyword && ['strong', 'partial', 'weak'].includes(k.strength))
      .slice(0, 10)
      .map((k) => ({
        keyword: String(k.keyword).trim(),
        strength: k.strength,
      })),

    missingKeywords: (data.missingKeywords || [])
      .filter((k) => k?.keyword && ['required', 'preferred'].includes(k.priority))
      .slice(0, 10)
      .map((k) => ({
        keyword: String(k.keyword).trim(),
        priority: k.priority,
      })),

    feedback: (data.feedback || [])
      .slice(0, 5)
      .map((f) => String(f).trim())
      .filter(Boolean),

    nextSteps: (data.nextSteps || [])
      .slice(0, 5)
      .map((s) => String(s).trim())
      .filter(Boolean),
  };
};

export const enrichSkillGapAnalysis = async (payload, maxRetries = 1) => {
  const { jobDescription, matchingKeywords, missingKeywords, totalExperienceYears, preferredRole } =
    payload;

  const prompt = `
You are a Resume Skill Gap Analyzer. Return ONLY valid JSON in this schema:

{
  "matchingKeywords": [{"keyword": "string", "strength": "strong|partial|weak"}],
  "missingKeywords": [{"keyword": "string", "priority": "required|preferred"}],
  "feedback": ["string"],
  "nextSteps": ["string"]
}

INPUT:
- Job Description: ${jobDescription}
- Preferred role: ${preferredRole}
- Total experience (years): ${totalExperienceYears}
- Matching keywords: ${matchingKeywords.join(', ') || '[]'}
- Missing keywords: ${missingKeywords.join(', ') || '[]'}

RULES:
1. Only use provided matching and missing keywords. Never invent new skills.
2. If no matching keywords, assume low JD/resume relevance and return empty matchingKeywords array.
3. Provide 1-3 concise, human-like feedback sentences about top-priority missing keywords.
4. Provide 1-3 actionable next steps for missing keywords.
5. Do NOT include enhancements.
6. Return JSON only.
`;
  const groq = new Groq({ apiKey: config.groqApiKey });

  for (let attempts = 0; attempts < maxRetries; attempts++) {
    try {
      const response = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 600,
        temperature: 0.1,
      });

      const text = response.choices[0].message.content.trim();

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) continue;

      const skillGapData = JSON.parse(jsonMatch[0]);
      const normalizedData = normalizeSkillEnrichment(skillGapData);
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
  let resumeSummary;
  if (resumeId) {
    const existingResume = await getResumeById(resumeId);
    resumeSummary = existingResume.summary;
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
    if (!uploadedResume?.cleanedText) {
      throw new ApiError('Resume parsing failed - no text extracted');
    }
    resumeSummary = uploadedResume.summary;
  }

  if (!resumeSummary) {
    throw new ApiError('Resume text extraction failed');
  }

  const resumeSkills = getResumeSkills(resumeSummary);

  const jdSkills = extractSkills(normalizeJobDescription(jobDescription), SKILLS_LIBRARY).map((s) =>
    s.toLowerCase(),
  );

  const matchingKeywords = jdSkills.filter((skill) => resumeSkills.includes(skill));
  const missingKeywords = jdSkills.filter((skill) => !resumeSkills.includes(skill));

  const analysedSkillGap = await enrichSkillGapAnalysis({
    jobDescription,
    matchingKeywords,
    missingKeywords,
    totalExperienceYears: resumeSummary.totalExperienceYears || 0,
    preferredRole: resumeSummary.primaryRole || null,
  });

  if (!analysedSkillGap) {
    throw new ApiError('Skill gap analysis failed - AI processing error');
  }

  const overallMatch = calculateOverallMatch(
    analysedSkillGap.matchingKeywords,
    analysedSkillGap.missingKeywords,
  );

  const analysis = {
    ...analysedSkillGap,
    overallMatch,
    primaryRole: resumeSummary.primaryRole,
    totalExperienceYears: resumeSummary.totalExperienceYears,
  };

  userRepository.updateLastAnalysis(userId, analysis);

  return analysis;
};
