import { pool } from '../database/db.js';
import { mapResume, mapResumeListItem } from '../mappers/resume.mapper.js';

export const createResumeTable = async () => {
  const query = `CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  public_id TEXT NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(20),
  summary JSONB NOT NULL,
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
  return rows.map(mapResumeListItem);
};

export const getResumeById = async (resumeId) => {
  const query = `SELECT * FROM resumes WHERE id=$1`;
  const { rows } = await pool.query(query, [resumeId]);
  return rows.map(mapResume);
};

export const saveResume = async (payload) => {
  const { userId, fileUrl, publicId, originalName, fileType, fileSize, cleanedText, summary } =
    payload;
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
  return mapResume(rows[0]);
};
