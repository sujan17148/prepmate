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
  size INT NOT NULL DEFAULT 0,  
  uploaded_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);`;
  await pool.query(query);
};

export const saveResume = async (payload) => {
  const { userId, fileUrl, publicId, originalName, fileType, fileSize, summary = null } = payload;
  const query = `INSERT INTO resumes (user_id,file_url,public_id,original_name,file_type,size,summary) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`;
  const values = [userId, fileUrl, publicId, originalName, fileType, fileSize, summary];
  const { rows } = await pool.query(query, values);
  return rows[0];
};
