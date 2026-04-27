import { config } from '../config/config.js';
import Groq from 'groq-sdk';
import * as questionRespository from '../repository/question.repository.js';
import * as interviewRespository from '../repository/interview.repository.js';
import { ApiError } from '../utility/apiError.js';

const getStatusMessage = (status) =>
  ({
    generating: 'Generating questions in background...',
    failed: 'Question generation failed',
    ready: 'Questions ready!',
  })[status] || 'Unknown status';

export const changeQuestionStatus = async ({ interviewId, status = null }) => {
  const updated = await interviewRespository.changeQuestionStatus({
    interviewId,
    status,
  });
  if (!updated) {
    throw new NotFoundError('Interview not found');
  }
  return updated;
};

export const generateQuestions = async (payload, maxRetries = 2) => {
  const { summary, role, difficultyLevel, questionCount } = payload;
  const groq = new Groq({ apiKey: config.groqApiKey });
  const prompt = `
You are generating interview questions for a verbal interview system.

CONTEXT (use in priority order):
1. Resume summary or job description (if provided)
2. Role
3. Difficulty level

Role: ${role}
Difficulty: ${difficultyLevel}
Context text:
${summary}

QUESTION DISTRIBUTION (by difficulty):
- Easy: ~80% theory, ~20% project-based, ~0% experience
- Medium: ~55% theory, ~30% project-based, ~15% experience
- Hard: ~35% theory, ~35% project-based, ~30% experience

RULES (MANDATORY):
- Generate EXACTLY ${questionCount} questions
- Questions must be verbal (no coding or writing code)
- Use ONLY the provided context; do not invent experience
- Skip categories if context is missing
- DO NOT explain your reasoning
- DO NOT include headings, markdown, or commentary
- DO NOT include any text before or after the JSON

OUTPUT FORMAT (STRICT):
Return ONLY a valid JSON array.
Each item must match exactly:
{"question":"<text>"}

VALID OUTPUT EXAMPLE:
[
  {"question":"Question 1"},
  {"question":"Question 2"}
]

INVALID OUTPUT (DO NOT DO THIS):
- Explanations
- Bullet points
- Headings like "Theory"
- Markdown
- Any text outside JSON

If you cannot comply, return an empty JSON array: []
`;
  for (let attempts = 0; attempts < maxRetries; attempts++) {
    try {
      const response = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 700,
        temperature: 0,
      });

      let text = response.choices[0].message.content.trim();
      const jsonMatch = text.match(/\[[\s\S]*?\]/);
      if (jsonMatch) text = jsonMatch[0];
      const rawQuestions = JSON.parse(text);
      if (!Array.isArray(rawQuestions)) return [];
      return rawQuestions
        .filter((q) => q.question && typeof q.question === 'string')
        .map((q) => ({ question: q.question.trim() }));
    } catch (err) {
      console.warn(`Attempt ${attempts + 1} failed:`, err.message);
    }
  }
  console.warn('All retries failed, returning empty');
  return [];
};

export const generateAndSaveQuestions = async (payload) => {
  const { interviewId, role, summary, difficultyLevel, questionCount } = payload;
  let rawQuestions = await generateQuestions({ role, summary, difficultyLevel, questionCount });
  if (!rawQuestions.length) {
    throw new ApiError('AI question generation failed: No questions returned');
  }
  const finalQuestions = rawQuestions
    .filter((q) => q.question && typeof q.question === 'string')
    .map((q) => ({ question: q.question.trim() }))
    .slice(0, questionCount);

  const questionPayloads = finalQuestions.map((q, idx) => ({
    interviewId,
    question: q.question,
    questionOrder: idx + 1,
  }));

  await questionRespository.insertManyQuestions(questionPayloads);
  await interviewRespository.updateQuestionsCount(interviewId, finalQuestions.length);
};

export const generateQuestionsInBackground = async ({
  interviewId,
  role,
  summary,
  difficultyLevel,
  questionCount,
}) => {
  try {
    await changeQuestionStatus({
      interviewId,
      status: 'generating',
    });

    await generateAndSaveQuestions({
      interviewId,
      role,
      summary,
      difficultyLevel,
      questionCount,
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

export const getQuestions = async (interviewId) => {
  const interview = await interviewRespository.getInterview(interviewId);
  if (!interview) throw new BadRequestError('Interview does not exist');
  if (interview.questionStatus === 'pending') throw new ApiError('Interview scheduling failed');

  if (interview.questionStatus === 'failed') {
    generateQuestionsInBackground({
      interviewId: interview.id,
      role: interview.role,
      summary: interview.summary,
      difficultyLevel: interview.difficultyLevel,
    }).catch((err) => {
      console.log('failed to trigger question regeneration', err);
    });
  }

  const questions =
    interview.questionStatus === 'ready'
      ? await questionRespository.listInterviewQuestions(interviewId)
      : [];

  return {
    message: getStatusMessage(interview.questionStatus),
    data: {
      interview,
      questions,
    },
  };
};
