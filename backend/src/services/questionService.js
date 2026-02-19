import { config } from '../config/config.js';
import Groq from 'groq-sdk';
import * as questionModel from '../models/questionModels.js';
import { ApiError } from '../utility/apiError.js';

export const generateQuestions = async (payload, maxRetries = 2) => {
  const { summary, role, difficultyLevel } = payload;
  const groq = new Groq({ apiKey: config.groqApiKey });
  //   const prompt = `2 questions from resume: ${summary}
  // Use CV skills/projects first (${role} secondary)
  // ${difficultyLevel} = CV-relative

  // **VALID JSON ONLY:** [{"question":"q1"},{"question":"q2"}]`;

  const prompt = `Generate EXACTLY 15 verbal interview questions from CV: ${summary}
Role: ${role} (${difficultyLevel})

Question mix by role level:
- Intern: 12 theory, 3 projects (0 exp)
- Mid: 8 theory, 4 projects, 3 exp  
- Senior: 5 theory, 5 projects, 5 exp

Order: theory → projects → exp
Available CV content only - skip unavailable categories
Skip coding questions that requires writing code

**EXACTLY 15 questions. JSON array ONLY:**
[{"question":"q1"},{"question":"q2"},...15 total]`;
  for (let attempts = 0; attempts < maxRetries; attempts++) {
    console.log('attemps : ', attempts);
    try {
      const response = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        // max_tokens: 120,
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
        .map((q) => ({ question: q.question.trim() }))
        .slice(0, 15);
    } catch (err) {
      console.warn(`Attempt ${attempts + 1} failed:`, err.message);
    }
  }
  console.warn('All retries failed, returning empty');
  return [];
};

export const generateAndSaveQuestions = async (payload) => {
  const { interviewId, role, summary, difficultyLevel } = payload;
  let rawQuestions = await generateQuestions({ role, summary, difficultyLevel });
  if (!rawQuestions.length) {
    throw new ApiError('AI question generation failed: No questions returned');
  }
  const questionPayloads = rawQuestions.map((q, idx) => ({
    interviewId,
    question: q.question,
    questionOrder: idx + 1,
  }));
  await questionModel.insertManyQuestions(questionPayloads);
};
