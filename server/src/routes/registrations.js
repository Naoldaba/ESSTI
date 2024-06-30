import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { asyncHandler } from "../middleware/error.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

const schema = z.object({
  first_name: z.string().trim().min(1, "First name is required").max(100),
  last_name: z.string().trim().min(1, "Last name is required").max(100),
  email: z.string().trim().email("A valid email is required").max(200),
  interest: z.string().trim().max(500).optional().or(z.literal("")),
});

// Public: submit a registration.
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = schema.parse(req.body);
    const { rows } = await query(
      `INSERT INTO registrations (first_name, last_name, email, interest)
       VALUES ($1, $2, $3, $4) RETURNING id, created_at`,
      [data.first_name, data.last_name, data.email.toLowerCase(), data.interest || null]
    );
    res.status(201).json({ ok: true, data: { id: rows[0].id } });
  })
);

// Admin: list registrations.
router.get(
  "/",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      "SELECT id, first_name, last_name, email, interest, created_at FROM registrations ORDER BY created_at DESC"
    );
    res.json({ ok: true, data: rows });
  })
);

export default router;
