import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { asyncHandler } from "../middleware/error.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

const schema = z.object({
  email: z.string().trim().email("A valid email is required").max(200),
});

// Public: subscribe. Idempotent — subscribing twice is a success, not an error.
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { email } = schema.parse(req.body);
    await query(
      "INSERT INTO subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING",
      [email.toLowerCase()]
    );
    res.status(201).json({ ok: true, data: { email: email.toLowerCase() } });
  })
);

// Admin: list subscribers.
router.get(
  "/",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      "SELECT id, email, created_at FROM subscribers ORDER BY created_at DESC"
    );
    res.json({ ok: true, data: rows });
  })
);

export default router;
