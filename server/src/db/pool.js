import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

// Return DATE columns (OID 1082) as plain "YYYY-MM-DD" strings instead of
// JS Date objects, which the driver otherwise builds at local midnight and
// then shifts across time zones on JSON serialization (off-by-one dates).
pg.types.setTypeParser(1082, (v) => v);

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
