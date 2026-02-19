import { pool } from '../database/db.js';

export const createUserTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(10) NOT NULL DEFAULT 'USER',
      avatar_url VARCHAR(255),
      avatar_public_id VARCHAR(255),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `;
  await pool.query(query);
};


export const getUserById = async (id) => {
  const query = `SELECT id,first_name,last_name,email,role,avatar_url,avatar_public_id FROM users WHERE id=$1`;
  const value = [id];
  const { rows } = await pool.query(query, value);
  return rows[0];
};

export const getUserByEmail = async (email) => {
  const query = `SELECT * FROM users WHERE email=$1`;
  const value = [email];
  const { rows } = await pool.query(query, value);
  return rows[0];
};

export const createUser = async (payload) => {
  const { firstName, lastName, email, password } = payload;
  const query = `INSERT INTO users (first_name,last_name,email,password) VALUES($1,$2,$3,$4) RETURNING id,first_name,last_name,email,role,avatar_url,avatar_public_id`;
  const values = [firstName, lastName, email, password];
  const { rows } = await pool.query(query, values);
  return rows[0];
};

export const updateUserAvatar = async (payload) => {
  const { userId, avatarUrl, publicId } = payload;
  const query = `
    UPDATE users
    SET avatar_url = $1,
        avatar_public_id = $2,
        updated_at = NOW()
    WHERE id = $3
    RETURNING id, avatar_url, avatar_public_id;
  `;
   const values = [avatarUrl, publicId, userId];
const { rows } = await pool.query(query, values);
return rows[0];
};
