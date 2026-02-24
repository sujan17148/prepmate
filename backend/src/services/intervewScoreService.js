import { config } from '../config/config.js';
import Groq from 'groq-sdk';
import * as interviewScoreModel from '../models/interviewScoreModels.js';
import * as interviewModel from '../models/interviewModels.js';
import { ApiError, BadRequestError } from '../utility/apiError.js';

export const getScoreStatusMessage = (status) =>
  ({
    processing: 'Score generation in progress...',
    failed: 'Score generation failed',
    generated: 'Score generated!',
  })[status] || 'Unknown status';

export const generateInterviewScores = async (questionAnswersPayload, maxRetries = 2) => {
  const prompt = `
   You are an expert interview evaluator.

Evaluate the following Q&A from a candidate. Provide a JSON with these fields:
{
  "relevance": 0-10,
  "clarity": 0-10,
  "completeness": 0-10,
  "overall": 0-10,
  "suggestions": ["..."],
  "feedback": ["..."]
}

- Make the suggestions actionable, friendly, and easy to follow.
- Make the feedback encouraging, human-like, and understandable.
- Avoid generic phrasing; write as if you are talking to the candidate directly.
- Explain gently where improvement is needed.
- Each suggestion and feedback item should feel personal and helpful.

Q&A:
${JSON.stringify(questionAnswersPayload)}
  `;
  const groq = new Groq({ apiKey: config.groqApiKey });
  for (let attempts = 0; attempts < maxRetries; attempts++) {
    try {
      const response = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 300,
        temperature: 0,
      });

      let text = response.choices[0].message.content.trim();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found in AI response');
      text = jsonMatch[0];

      const scoreResult = JSON.parse(text);
      const keys = ['relevance', 'clarity', 'completeness', 'overall', 'suggestions', 'feedback'];
      for (const k of keys) {
        if (!(k in scoreResult)) throw new Error(`Missing key: ${k}`);
      }
      scoreResult.suggestions = Array.isArray(scoreResult.suggestions)
        ? scoreResult.suggestions
        : [];
      scoreResult.feedback = Array.isArray(scoreResult.feedback) ? scoreResult.feedback : [];
      ['relevance', 'clarity', 'completeness', 'overall'].forEach((k) => {
        scoreResult[k] = Math.max(0, Math.min(10, Number(scoreResult[k] || 0)));
      });

      return scoreResult;
    } catch (err) {
      console.warn(`Attempt ${attempts + 1} failed:`, err.message);
    }
  }

  console.warn('All retries failed, returning default empty score');
  return {
    relevance: 0,
    clarity: 0,
    completeness: 0,
    overall: 0,
    suggestions: [],
    feedback: [],
  };
};

export const generateAndSaveScores = async (interviewId) => {
  const questionAnswersPayload = await interviewScoreModel.buildQAPayload(interviewId);
  if (!questionAnswersPayload.length) {
    throw new Error('No answers found for interview');
  }
  const generatedScore = await generateInterviewScores(questionAnswersPayload);
  await interviewScoreModel.insertInterviewScore(interviewId, generatedScore);
};

export const generateInterviewScoreInBackground = async (interviewId) => {
  try {
    await interviewModel.updateScoreStatus(interviewId, 'processing');
    await generateAndSaveScores(interviewId);
    await interviewModel.updateScoreStatus(interviewId, 'generated');
  } catch (err) {
    await interviewModel.updateScoreStatus(interviewId, 'failed');
    console.error('Score generation failed:', err);
  }
};

export const getInterviewScore = async (interviewId) => {
  const interview = await interviewModel.getInterview(interviewId);
  if (!interview) throw new BadRequestError('Interview does not exist');

  if (interview.status !== 'completed') {
    throw new BadRequestError(`Cannot fetch feedback: interview is ${interview.status}`);
  }

  if (interview.score_status === 'pending') {
    throw new ApiError('Score generation failed unexpectedly');
  }
  if (interview.score_status === 'failed') {
    generateInterviewScoreInBackground(interviewId).catch((err) => {
      console.log('Failed to trigger score regeneration', err);
    });
  }
  const scores =
    interview.score_status === 'generated'
      ? await interviewScoreModel.getInterviewScore(interviewId)
      : null;

  const message = getScoreStatusMessage(interview.score_status);
  const filterednterview = {
    role: interview.role,
    difficulty_level: interview.difficulty_level,
    status: interview.status,
    finished_at: interview.finished_at,
    score_status: interview.score_status,
  };

  return {
    message,
    data: {
      interview: filterednterview,
      scores,
    },
  };
};
