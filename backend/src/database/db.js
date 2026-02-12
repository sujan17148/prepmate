import { config } from '../config/config.js';
import pkg from 'pg';
const { Pool } = pkg;

export const pool = new Pool({
  connectionString: config.databaseURl,
  ssl: {
    rejectUnauthorized: false,
  },
});

export const testConnection = async () => {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('DB connected:', res.rows[0]);
  } catch (err) {
    console.error('DB connection error:', err);
  } finally {
    await pool.end();
  }
};

