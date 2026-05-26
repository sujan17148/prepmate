import * as resumeRespository from '../repository/resume.repository.js';
import * as userRepository from '../repository/user.repository.js';
import { cleanupLocalFile } from '../utility/fileCleanup.js';
import { NotFoundError, ApiError } from '../utility/apiError.js';
import Groq from 'groq-sdk';
import { parseResume, removePII, summarizeResume } from './resumeParse.service.js';
import { config } from '../config/config.js';
import { calculateOverallMatch, jaccardSimilarity } from '../utility/skills.js';
import type {
  AnalyseResumePayload,
  AnalysisEnrichmentPayload,
  AnalysisEnrichmentResponse,
  UploadResumePayload,
} from '../types/resume.js';
import { parseResumeSummary, type ResumeSummary } from '../zodSchema/resume.schema.js';
import type { Prisma } from '../generated/prisma/client.js';

export const getResumes = async (userId: string) => {
  return await resumeRespository.listResumes(userId);
};

export const getResumeById = async (resumeId: string) => {
  const resume = await resumeRespository.getResumeById(resumeId);
  if (!resume) throw new NotFoundError('Resume does not exist');
  return resume;
};

export const uploadResume = async (
  userId: string,
  { filePath, originalName, size, fileType }: UploadResumePayload,
) => {
  try {
    const cleanedText = await parseResume(filePath);
    const cleanedTextWithPii = removePII(cleanedText);

    const summary = await summarizeResume(cleanedTextWithPii);
    if (!summary) throw new ApiError('Resume summary extraction failed');
    const resumeRecord = await resumeRespository.saveResume({
      userId,
      originalName,
      size,
      fileType,
      cleanedText: cleanedTextWithPii,
      summary: summary as unknown as Prisma.InputJsonValue,
    });
    return resumeRecord;
  } finally {
    await cleanupLocalFile(filePath);
  }
};

const normalizeSkillEnrichment = (data: AnalysisEnrichmentResponse) => {
  if (!data || typeof data !== 'object') {
    throw new ApiError('Invalid AI response: missing JSON object', 500);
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

export const enrichSkillGapAnalysis = async (
  payload: AnalysisEnrichmentPayload,
  maxRetries = 1,
): Promise<AnalysisEnrichmentResponse | null> => {
  const {
    jobDescription,
    matchingKeywords,
    missingKeywords,
    totalYearsOfExperience,
    preferredRole,
  } = payload;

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
- Total experience (years): ${totalYearsOfExperience}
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

      const text = response.choices[0]?.message?.content?.trim();
      if (!text) throw new ApiError('Empty response from Groq');

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) continue;

      const skillGapData = JSON.parse(jsonMatch[0]);
      const normalizedData = normalizeSkillEnrichment(skillGapData);
      return normalizedData;
    } catch (err) {
      if (err instanceof Error)
        console.warn(`Skill gap analysis attempt ${attempts + 1} failed:`, err.message);
    }
  }

  console.warn('All skill gap analysis retries failed');
  return null;
};

export const analyseResumeSkillGap = async (
  userId: string,
  { jobDescription, resumeId, resume }: AnalyseResumePayload,
) => {
  let resumeSummary: string | ResumeSummary | null = null;
  if (resumeId) {
    const existingResume = await getResumeById(resumeId);
    resumeSummary = parseResumeSummary(existingResume.summary);
  }
  if (resume) {
    const extension = resume.originalname.split('.').pop();
    const uploadedResume = await uploadResume(userId, {
      filePath: resume.path,
      originalName: resume.originalname,
      size: resume.size ?? 0,
      fileType: extension!,
    });
    if (!uploadedResume?.cleanedText) {
      throw new ApiError('Resume parsing failed - no text extracted', 500);
    }
    resumeSummary = parseResumeSummary(uploadedResume.summary);
  }

  if (!resumeSummary) {
    throw new ApiError('Resume text extraction failed', 500);
  }

  //    JACCARD SIMILARITY
  //  - Formula: score = |intersection| / |union|
  //  - Measures bidirectional keyword overlap between resume and JD skill sets
  //  - Range: 0 (no overlap) to 1 (identical sets)
  //  - Reference: Jaccard, P. (1912). "The distribution of flora in the alpine zone"

  const { matchingKeywords, missingKeywords, jaccardScore, coverageScore } = jaccardSimilarity(
    resumeSummary,
    jobDescription,
  );

  const analysedSkillGap = await enrichSkillGapAnalysis({
    jobDescription,
    matchingKeywords,
    missingKeywords,
    totalYearsOfExperience: resumeSummary.totalYearsOfExperience || 0,
    preferredRole: resumeSummary.primaryRole,
  });

  if (!analysedSkillGap) {
    throw new ApiError('Skill gap analysis failed - AI processing error', 500);
  }

  //   WEIGHTED ADDITIVE SCORING MODEL
  // - Formula: Score = BASE + Σ(matchWeight * normalized match) - Σ(penaltyWeight * normalized penalty)
  // - Match weights: strong=1.0, partial=0.6, weak=0.3
  // - Penalty weights: required=1.0, preferred=0.5
  // - Scores normalized relative to total keyword count for fairness
  // - Reference: Fishburn, P.C. (1967). "Additive Utilities with Incomplete Product Set"

  const overallMatch = calculateOverallMatch(
    analysedSkillGap.matchingKeywords,
    analysedSkillGap.missingKeywords,
  );

  const analysis = {
    ...analysedSkillGap,
    jaccardScore,
    coverageScore,
    overallMatch,
    primaryRole: resumeSummary.primaryRole,
    totalExperienceYears: resumeSummary.totalYearsOfExperience,
  };

  userRepository.updateLastAnalysis(userId, analysis as unknown as Prisma.InputJsonValue);

  return analysis;
};
