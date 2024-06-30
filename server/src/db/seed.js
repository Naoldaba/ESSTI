import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { pool } from "./pool.js";

dotenv.config();

async function seed() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.");
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO admins (email, password_hash, name)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [email.toLowerCase(), hash, "ESSTI Admin"]
  );
  console.log(`Admin account ready: ${email}`);

  // A couple of example news items (only if the table is empty).
  const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM news");
  if (rows[0].n === 0) {
    await pool.query(
      `INSERT INTO news (title, slug, summary, body, category, event_date) VALUES
       ($1,$2,$3,$4,$5,$6),($7,$8,$9,$10,$11,$12)`,
      [
        "ESSTI launches new remote-sensing initiative",
        "remote-sensing-initiative",
        "A new program to expand Ethiopia's earth-observation capacity.",
        "The Ethiopian Space Science and Technology Institute announced a new initiative focused on remote sensing and geospatial data for agriculture and climate monitoring.",
        "news",
        null,
        "Public astronomy night at Entoto Observatory",
        "entoto-astronomy-night",
        "Join us for a guided stargazing evening open to the public.",
        "ESSTI invites students and families to an evening of telescope viewing and talks at the Entoto Observatory and Research Center.",
        "event",
        "2027-01-15",
      ]
    );
    console.log("Seeded example news items.");
  }

  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
