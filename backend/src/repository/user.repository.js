import { pool } from '../database/db.js';
import { mapUser } from '../mappers/user.mapper.js';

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
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      last_analysis JSONB
    );
  `;
  await pool.query(query);
};

export const getUserById = async (id) => {
  const query = `SELECT * FROM users WHERE id=$1`;
  const value = [id];
  const { rows } = await pool.query(query, value);
  return mapUser(rows[0]);
};

export const getUserByEmail = async (email) => {
  const query = `SELECT * FROM users WHERE email=$1`;
  const value = [email];
  const { rows } = await pool.query(query, value);
  return rows[0];
};

export const createUser = async (payload) => {
  const { firstName, lastName, email, password } = payload;
  const query = `INSERT INTO users (first_name,last_name,email,password) VALUES($1,$2,$3,$4) RETURNING *`;
  const values = [firstName, lastName, email, password];
  const { rows } = await pool.query(query, values);
  return mapUser(rows[0]);
};

export const updateUserAvatar = async (payload) => {
  const { userId, avatarUrl, publicId } = payload;
  const query = `
    UPDATE users
    SET avatar_url = $1,
        avatar_public_id = $2,
        updated_at = NOW()
    WHERE id = $3
    RETURNING *;
  `;
  const values = [avatarUrl, publicId, userId];
  const { rows } = await pool.query(query, values);
  return mapUser(rows[0]);
};

export const updateUserPassword = async (email, hashedPassword) => {
  const query = `
    UPDATE users
    SET password = $1,
        updated_at = NOW()
    WHERE email = $2
    RETURNING *
  `;

  const values = [hashedPassword, email];

  const { rows } = await pool.query(query, values);
  return mapUser(rows[0]);
};

export const updateUserProfile = async ({ userId, firstName, lastName }) => {

  console.log(firstName,lastName)

  const query = `
    UPDATE users
    SET first_name = COALESCE($1, first_name),
        last_name  = COALESCE($2, last_name),
        updated_at = NOW()
    WHERE id = $3
    RETURNING *
  `;

  const values = [firstName, lastName, userId];

  const { rows } = await pool.query(query, values);
  return mapUser(rows[0]);
};

export const fetchLastAnalysis = async (userId) => {
  const query = `SELECT last_analysis FROM users WHERE id = $1`;
  const { rows } = await pool.query(query, [userId]);
  return rows[0]?.last_analysis;
};

export const updateLastAnalysis = async (userId, lastAnalysis) => {
  const query = `UPDATE users SET last_analysis = $1 WHERE id = $2 RETURNING last_analysis`;
  const values = [lastAnalysis, userId];
  const { rows } = await pool.query(query, values);
  return rows[0]?.last_analysis;
};
