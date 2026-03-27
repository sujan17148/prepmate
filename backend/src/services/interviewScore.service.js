import { config } from '../config/config.js';
import Groq from 'groq-sdk';
import * as interviewScoreRepository from '../repository/interviewScore.repository.js';
import * as interviewRepository from '../repository/interview.repository.js';
import { ApiError, BadRequestError } from '../utility/apiError.js';

export const getScoreStatusMessage = (status) =>
  ({
    processing: 'Score generation in progress...',
    failed: 'Score generation failed',
    generated: 'Score generated!',
  })[status] || 'Unknown status';

export const generateInterviewScores = async (questionAnswersPayload, maxRetries = 2) => {
  const prompt = `
You are an expert interview evaluator. Respond with **ONLY** valid JSON. No introductions, no explanations, no markdown, no extra text.

Evaluate this Q&A and return exactly this JSON structure:

{
  "relevance": 0-10,
  "clarity": 0-10, 
  "completeness": 0-10,
  "overall": 0-10,
  "suggestions": ["actionable suggestion 1", "actionable suggestion 2"],
  "feedback": ["encouraging feedback 1", "encouraging feedback 2"]
}

Guidelines (for your evaluation only, don't mention them):
- relevance: How directly the answer addresses the question (0-10)
- clarity: How clear and well-structured the response is (0-10)  
- completeness: How thorough and comprehensive the answer is (0-10)
- overall: Combined quality score (0-10)
- suggestions: 2-3 actionable, friendly tips phrased like "Try adding specific examples next time"
- feedback: 2-3 encouraging comments phrased like "I love your enthusiasm for this topic!"

Q&A: ${JSON.stringify(questionAnswersPayload)}

Respond with JSON only.
`;
  const groq = new Groq({ apiKey: config.groqApiKey });
  for (let attempts = 0; attempts < maxRetries; attempts++) {
    try {
      const response = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
        temperature: 0,
      });

      let text = response.choices[0].message.content.trim();
      console.log(text);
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

  console.warn('All retries failed, returning null');
  return null;
};

export const generateAndSaveScores = async (interviewId) => {
  const questionAnswersPayload = await interviewScoreRepository.buildQAPayload(interviewId);
  if (!questionAnswersPayload.length) {
    throw new Error('No answers found for interview');
  }
  const generatedScore = await generateInterviewScores(questionAnswersPayload);
  if (!generatedScore) throw new ApiError('Could not generate interview scores');
  await interviewScoreRepository.insertInterviewScore(interviewId, generatedScore);
};

export const generateInterviewScoreInBackground = async (interviewId) => {
  try {
    await interviewRepository.updateScoreStatus(interviewId, 'processing');
    await generateAndSaveScores(interviewId);
    await interviewRepository.updateScoreStatus(interviewId, 'generated');
  } catch (err) {
    await interviewRepository.updateScoreStatus(interviewId, 'failed');
    console.error('Score generation failed:', err);
  }
};

export const getInterviewScore = async (interviewId) => {
  const interview = await interviewRepository.getInterview(interviewId);
  if (!interview) throw new BadRequestError('Interview does not exist');

  if (interview.status !== 'completed') {
    throw new BadRequestError(`Cannot fetch feedback: interview is ${interview.status}`);
  }

  if (interview.scoreStatus === 'pending') {
    throw new ApiError('Score generation failed unexpectedly');
  }
  if (interview.scoreStatus === 'failed') {
    generateInterviewScoreInBackground(interviewId).catch((err) => {
      console.log('Failed to trigger score regeneration', err);
    });
  }
  const scores =
    interview.scoreStatus === 'generated'
      ? await interviewScoreRepository.getInterviewScore(interviewId)
      : null;

  const message = getScoreStatusMessage(interview.scoreStatus);
  const filterednterview = {
    role: interview.role,
    difficultyLevel: interview.difficultyLevel,
    status: interview.status,
    finishedAt: interview.finishedAt,
    scoreStatus: interview.scoreStatus,
    questionStatus: interview.questionStatus,
  };

  return {
    message,
    data: {
      interview: filterednterview,
      scores,
    },
  };
};
