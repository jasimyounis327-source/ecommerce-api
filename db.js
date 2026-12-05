import pg from "pg"; // Load the 'pg' library so Node can talk to PostgreSQL

const { Pool } = pg; // Pool manages multiple reusable connections to the database

// Use DATABASE_URL if set (like in GitHub Actions), otherwise connect to local Postgres
export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://postgres:password123@localhost:5432/ecommerce_test",
});

// Create the 'users' table if it does not already exist
export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL
    );
  `);
}