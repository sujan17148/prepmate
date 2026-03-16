import { pool } from '../database/db.js';
import { mapAnswers } from '../mappers/answer.mapper.js';

//scores will be added later to answers
export const createAnswersTable = async () => {
  const query = `CREATE TABLE interview_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  interview_id UUID NOT NULL,
  question_id UUID NOT NULL,

  answer_text TEXT,

  created_at TIMESTAMP DEFAULT NOW(),

  CONSTRAINT fk_answer_interview
    FOREIGN KEY (interview_id)
    REFERENCES interviews(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_answer_question
    FOREIGN KEY (question_id)
    REFERENCES interview_questions(id)
    ON DELETE CASCADE,

  CONSTRAINT unique_answer
    UNIQUE (interview_id, question_id),
     
  CONSTRAINT fk_answer_question_belongs_to_interview
    FOREIGN KEY (question_id, interview_id)
    REFERENCES interview_questions (id, interview_id)
    ON DELETE CASCADE
);
`;

  await pool.query(query);
};

export const saveAnswer = async (payload) => {
  const { interviewId, questionId, answer } = payload;
  const query = `INSERT INTO interview_answers (interview_id,question_id,answer_text) VALUES($1,$2,$3) RETURNING *`;
  const values = [interviewId, questionId, answer];
  const { rows } = await pool.query(query, values);
  return mapAnswers(rows[0]);
};

export const listAnswers = async (questionId) => {
  const query = `SELECT * FROM interview_answers where question_id=$1`;
  const values = [questionId];
  const { rows } = await pool.query(query, values);
  return mapAnswer(rows[0]);
};

export const deleteAnswers = async (interviewId) => {
  const query = `DELETE FROM interview_answers WHERE interview_id=$1`;
  const values = [interviewId];
  return await pool.query(query, values);
};
