import { pool } from '../database/db.js';
import {
  mapInterviewQA,
  mapInterviews,
  mapInterviewSummary,
  mapInterviewWithScore,
} from '../mappers/interview.mapper.js';

export const createInterviewTable = async () => {
  const query = `CREATE TABLE interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  user_id UUID NOT NULL,

  role TEXT NOT NULL,

  difficulty_level TEXT CHECK (
    difficulty_level IN ('easy', 'medium', 'hard')
  ) NOT NULL,

  status TEXT CHECK (
    status IN ('scheduled', 'in_progress', 'abandoned', 'completed')
  ) NOT NULL DEFAULT 'scheduled',

  question_status TEXT CHECK (
    question_status IN ('pending', 'generating', 'ready', 'failed')
  ) NOT NULL DEFAULT 'pending',

  score_status TEXT CHECK (
    score_status IN ('pending', 'processing', 'generated', 'failed')
  ) NOT NULL DEFAULT 'pending',

  answer_count INT NOT NULL DEFAULT 0,
  questions_count INT NOT NULL DEFAULT 0,

  started_at TIMESTAMP,
  finished_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_ping_at TIMESTAMP DEFAULT NOW(),

  CONSTRAINT fk_interview_user
    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_interviews_in_progress
ON interviews(last_ping_at)
WHERE status = 'in_progress';`;
  await pool.query(query);
};

export const deleteInterview = async (interviewId) => {
  const query = `DELETE FROM interviews WHERE id=$1 RETURNING *`;
  const { rows } = await pool.query(query, [interviewId]);
  return mapInterviews(rows[0]);
};

export const getInterviewCount = async (payload) => {
  const { userId, status = null, difficultyLevel = null, search = null } = payload;
  const values = [userId];
  const filters = [];
  let idx = 2;

  if (status) {
    filters.push(`status = $${idx++}`);
    values.push(status);
  }

  if (difficultyLevel) {
    filters.push(`difficulty_level = $${idx++}`);
    values.push(difficultyLevel);
  }

  if (search) {
    filters.push(`role ILIKE $${idx++}`);
    values.push(`%${search}%`);
  }

  const whereClause = filters.length ? 'AND ' + filters.join(' AND ') : '';

  const query = `SELECT COUNT(id)::int as count FROM interviews WHERE user_id=$1 ${whereClause}`;
  const { rows } = await pool.query(query, values);
  return rows[0].count;
};

export const listInterviews = async (payload) => {
  const {
    userId,
    status = null,
    difficultyLevel = null,
    search = null,
    page = 1,
    limit = 25,
  } = payload;

  const values = [userId];
  const filters = [];
  let idx = 2;

  if (status) {
    filters.push(`i.status = $${idx++}`);
    values.push(status);
  }

  if (difficultyLevel) {
    filters.push(`i.difficulty_level = $${idx++}`);
    values.push(difficultyLevel);
  }

  if (search) {
    filters.push(`i.role ILIKE $${idx++}`);
    values.push(`%${search}%`);
  }

  const whereClause = filters.length ? 'AND ' + filters.join(' AND ') : '';

  const offset = (page - 1) * limit;
  values.push(limit, offset);

  const query = `
    SELECT  
      i.id,
      i.user_id,
      COALESCE(i.role, '') AS role,
      COALESCE(i.difficulty_level, '') AS difficulty_level,
      COALESCE(i.status, '') AS status,
      i.question_status,
      i.answer_count,
      i.questions_count,
      i.started_at,
      i.finished_at,
      s.overall_score
    FROM interviews i
    LEFT JOIN interview_scores s ON s.interview_id = i.id
    WHERE i.user_id = $1
      ${whereClause}
    ORDER BY i.created_at DESC NULLS LAST
    LIMIT $${idx++} OFFSET $${idx++};
  `;

  const { rows } = await pool.query(query, values);
  return rows.map(mapInterviewWithScore);
};

export const getInterviewSummary = async (userId) => {
  const query = `
   SELECT 
  i.status, 
  COUNT(i.id) AS count,
  ROUND(
    AVG(
      CASE 
        WHEN i.status = 'completed' 
        THEN s.overall_score 
      END
    )::numeric,
    2
  ) AS average_score
  FROM interviews i
  LEFT JOIN interview_scores s ON s.interview_id = i.id
  WHERE i.user_id = $1
    GROUP BY i.status
  `;
  const { rows } = await pool.query(query, [userId]);
  return rows.map(mapInterviewSummary);
};

export const changeQuestionStatus = async ({ status, interviewId }) => {
  const query = `UPDATE interviews SET question_status=COALESCE($1,question_status), updated_at = NOW() WHERE id=$2 RETURNING *`;
  const values = [status, interviewId];
  const { rows } = await pool.query(query, values);
  return mapInterviews(rows[0]);
};

export const changeAnswerCount = async ({ status, interviewId }) => {
  const query = `UPDATE interviews SET  answer_count=COALESCE($1,answer_count), updated_at = NOW() WHERE id=$2 RETURNING *`;
  const values = [status, interviewId];
  const { rows } = await pool.query(query, values);
  return mapInterviews(rows[0]);
};

export const changeInterviewStatus = async ({ status, interviewId }) => {
  const query = `UPDATE interviews SET status=COALESCE($1,status), updated_at = NOW() WHERE id=$2 RETURNING *`;
  const values = [status, interviewId];
  const { rows } = await pool.query(query, values);
  return mapInterviews(rows[0]);
};

export const scheduleInterview = async (interviewPayload) => {
  const { userId, role, difficultyLevel, questionCount } = interviewPayload;
  const query = `
    INSERT INTO interviews 
      (user_id, role, difficulty_level,questions_count)
    VALUES ($1, $2, $3,$4)
    RETURNING *;
  `;
  const values = [userId, role, difficultyLevel, questionCount];
  const { rows } = await pool.query(query, values);
  return mapInterviews(rows[0]);
};

export const getInterview = async (interviewId) => {
  const query = `SELECT * FROM interviews WHERE id=$1 `;
  const values = [interviewId];
  const { rows } = await pool.query(query, values);
  return mapInterviews(rows[0]);
};

export const pingInterview = async (interviewId) => {
  const query = `UPDATE interviews SET last_ping_at = NOW() 
     WHERE id = $1 AND status = 'in_progress'`;
  await pool.query(query, [interviewId]);
};

export const abandonStaleInterviews = async () => {
  const query = `UPDATE interviews
    SET status = 'abandoned'
    WHERE status = 'in_progress'
    AND last_ping_at < NOW() - INTERVAL '60 seconds'`;
  await pool.query(query);
};

export const updateStatus = async (interviewId, status, extra = {}) => {
  const { startedAt = null, finishedAt = null } = extra;

  const query = `
    UPDATE interviews
    SET status = $2,
        started_at = COALESCE($3, started_at),
        finished_at = COALESCE($4, finished_at),
        updated_at = NOW()
    WHERE id = $1
    RETURNING *;
  `;

  const values = [interviewId, status, startedAt, finishedAt];

  const { rows } = await pool.query(query, values);
  return mapInterviews(rows[0]);
};

export const resetInterview = async (interviewId) => {
  const query = `
    UPDATE interviews
    SET
      status = 'in_progress',
      question_status = 'ready',
      answer_count = 0,
      started_at = NULL,
      finished_at = NULL,
      updated_at = NOW()
    WHERE id = $1 
    RETURNING *;
  `;
  const { rows } = await pool.query(query, [interviewId]);
  return mapInterviews(rows[0]);
};

export const incrementAnswerCount = async (interviewId) => {
  const query = `
    UPDATE interviews
    SET answer_count = answer_count + 1
    WHERE id = $1
    RETURNING *;
  `;
  const { rows } = await pool.query(query, [interviewId]);
  return mapInterviews(rows[0]);
};

export const updateQuestionsCount = async (interviewId, questionCount) => {
  const query = `
    UPDATE interviews
    SET questions_count = $2,
        updated_at = NOW()
    WHERE id = $1
    RETURNING *;
  `;
  const { rows } = await pool.query(query, [interviewId, questionCount]);
  return mapInterviews(rows[0]);
};

export const updateScoreStatus = async (interviewId, scoreStatus) => {
  const query = `
    UPDATE interviews
    SET score_status = $2,
        updated_at = NOW()
    WHERE id = $1
    RETURNING *;
  `;
  const { rows } = await pool.query(query, [interviewId, scoreStatus]);
  return mapInterviews(rows[0]);
};

export const getInterviewQA = async (interviewId) => {
  const query = `
    SELECT 
      iq.question_text,
      ia.answer_text
    FROM interview_questions iq
    LEFT JOIN interview_answers ia 
           ON ia.question_id = iq.id AND ia.interview_id = $1
    WHERE iq.interview_id = $1
    ORDER BY iq.question_order ASC;
  `;

  const { rows } = await pool.query(query, [interviewId]);
  return rows.map(mapInterviewQA);
};
