import { pool } from '../database/db.js';

export const createInterviewTable = async () => {
  const query = `CREATE TABLE interviews (
   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   user_id UUID NOT NULL,
   summary_snapshot TEXT NOT NULL, -- 🔒 frozen at interview creation

  role TEXT NOT NULL,

  difficulty_level TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) NOT NULL,

  status TEXT CHECK (
    status IN ('scheduled', 'in_progress', 'cancelled',  'completed')
  ) NOT NULL DEFAULT 'scheduled',

  question_status TEXT CHECK question_status IN ('pending','generating','ready','failed')
  NOT NULLL DEFAULT 'pending'

  scheduled_at TIMESTAMP NOT NULL DEFAULT NOW(),
  started_at TIMESTAMP,
  finished_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  CONSTRAINT fk_interview_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );`;
  await pool.query(query);
};

export const changeQuestionStatus = async ({ status, interviewId }) => {
  const query = `UPDATE interviews SET question_status=COALESCE($1,question_status), updated_at = NOW() WHERE id=$2 RETURNING id,question_status`;
  const values = [status, interviewId];
  const { rows } = await pool.query(query, values);
  return rows[0] ?? null;
};

export const scheduleInterview = async (interviewPayload) => {
  const { userId, summary, role, difficultyLevel, scheduledAt } = interviewPayload;
  const query = `
    INSERT INTO interviews 
      (user_id, summary_snapshot, role, difficulty_level,scheduled_at)
    VALUES ($1, $2, $3, $4, COALESCE($5, NOW()))
    RETURNING *;
  `;
  const values = [userId, summary, role, difficultyLevel, scheduledAt ?? null];
  const { rows } = await pool.query(query, values);
  return rows[0];
};
