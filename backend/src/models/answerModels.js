import { pool } from '../database/db.js';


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
    UNIQUE (interview_id, question_id)
);
`;

  await pool.query(query);
};
