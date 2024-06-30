import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Copy server/.env.example to .env and configure it.");
  process.exit(1);
}

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // Enable SSL automatically for hosted databases that require it.
  ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : undefined,
});

export const query = (text, params) => pool.query(text, params);
