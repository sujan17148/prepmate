import { pool } from '../database/db.js';
import { mapInterviewQuestion } from '../mappers/question.mapper.js';

export const createQuestionTable = async () => {
  const query = ` CREATE TABLE interview_questions(
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL,

  question_text TEXT NOT NULL,
  question_order INT NOT NULL,

  created_at TIMESTAMP DEFAULT NOW(),

  CONSTRAINT fk_question_interview
    FOREIGN KEY (interview_id)
    REFERENCES interviews(id)
    ON DELETE CASCADE,

  CONSTRAINT uq_question_interview
    UNIQUE (id, interview_id)

  CONSTRAINT unique_question_order
    UNIQUE (interview_id, question_order)
);`;
  await pool.query(query);
};

export const insertManyQuestions = async (questions) => {
  const values = [];
  const placeholders = questions.map((q, i) => {
    const idx = i * 3;
    values.push(q.interviewId, q.question, q.questionOrder);
    return `($${idx + 1}, $${idx + 2} ,$${idx + 3})`;
  });

  const query = `
    INSERT INTO interview_questions (interview_id, question_text,question_order)
    VALUES ${placeholders.join(', ')}
    RETURNING *;
  `;

  const { rows } = await pool.query(query, values);
  return rows.map(mapInterviewQuestion);
};

export const listInterviewQuestions = async (interviewId) => {
  const query = `SELECT * FROM interview_questions WHERE interview_id=$1`;
  const values = [interviewId];
  const { rows } = await pool.query(query, values);
  return rows.map(mapInterviewQuestion);
};
