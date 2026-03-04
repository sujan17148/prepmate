import { pool } from '../database/db.js';

export const createResumeTable = async () => {
  const query = `CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  public_id TEXT NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(20),
  summary TEXT,
  cleaned_text TEXT NOT NULL,
  size INT NOT NULL DEFAULT 0,  
  uploaded_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);`;
  await pool.query(query);
};

export const listResumes = async (userId) => {
  const query = `SELECT id,user_id,original_name,size,summary FROM resumes WHERE user_id=$1 ORDER BY uploaded_at DESC LIMIT 3`;
  const { rows } = await pool.query(query, [userId]);
  return rows;
};

export const getResumeById = async (resumeId) => {
  const query = `SELECT * FROM resumes WHERE id=$1`;
  const { rows } = await pool.query(query, [resumeId]);
  return rows[0];
};

export const saveResume = async (payload) => {
  const {
    userId,
    fileUrl,
    publicId,
    originalName,
    fileType,
    fileSize,
    cleanedText,
    summary = null,
  } = payload;
  const query = `INSERT INTO resumes (user_id,file_url,public_id,original_name,file_type,size,cleaned_text,summary) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`;
  const values = [
    userId,
    fileUrl,
    publicId,
    originalName,
    fileType,
    fileSize,
    cleanedText,
    summary,
  ];
  const { rows } = await pool.query(query, values);
  return rows[0];
};
