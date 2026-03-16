import { pool } from '../database/db.js';
import { mapInterviewFeedback, mapQA } from '../mappers/interviewScore.mapper.js';

export const createInterviewFeedback = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS interview_scores (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

      interview_id UUID NOT NULL UNIQUE
        REFERENCES interviews(id)
        ON DELETE CASCADE,

      relevance_score INT NOT NULL CHECK (relevance_score BETWEEN 0 AND 10),
      clarity_score INT NOT NULL CHECK (clarity_score BETWEEN 0 AND 10),
      completeness_score INT NOT NULL CHECK (completeness_score BETWEEN 0 AND 10),
      overall_score INT NOT NULL CHECK (overall_score BETWEEN 0 AND 10),

      suggestions JSONB NOT NULL DEFAULT '[]',
      feedback JSONB NOT NULL DEFAULT '[]',

      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `;

  await pool.query(query);
};

export const buildQAPayload = async (interviewId) => {
  const query = `
    SELECT q.question_text, a.answer_text
    FROM interview_questions q
    JOIN interview_answers a ON a.question_id = q.id
    WHERE q.interview_id = $1
    ORDER BY q.question_order;
  `;
  const { rows } = await pool.query(query, [interviewId]);
  return rows.map(mapQA);
};

export const insertInterviewScore = async (interviewId, payload) => {
  const { relevance, clarity, completeness, overall, suggestions, feedback } = payload;

  const query = `
    INSERT INTO interview_scores (
      interview_id,
      relevance_score,
      clarity_score,
      completeness_score,
      overall_score,
      suggestions,
      feedback
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
  `;

  const values = [
    interviewId,
    relevance,
    clarity,
    completeness,
    overall,
    JSON.stringify(suggestions),
    JSON.stringify(feedback),
  ];

  await pool.query(query, values);
};

export const getInterviewScore = async (interviewId) => {
  const query = `
    SELECT *
    FROM interview_scores
    WHERE interview_id = $1
    LIMIT 1
  `;
  const { rows } = await pool.query(query, [interviewId]);
  return mapInterviewFeedback(rows[0]);
};
