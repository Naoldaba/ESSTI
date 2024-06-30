import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { query } from "../db/pool.js";
import { asyncHandler } from "../middleware/error.js";
import { signToken, requireAdmin } from "../middleware/auth.js";

const router = Router();

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = schema.parse(req.body);
    const { rows } = await query(
      "SELECT id, email, password_hash, name FROM admins WHERE email = $1",
      [email.toLowerCase()]
    );
    const admin = rows[0];
    // Compare even when no user, to reduce timing signal; use a dummy hash.
    const hash = admin ? admin.password_hash : "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv";
    const valid = await bcrypt.compare(password, hash);
    if (!admin || !valid) {
      return res.status(401).json({ ok: false, error: "Invalid email or password" });
    }
    const token = signToken({ sub: admin.id, email: admin.email });
    res.json({ ok: true, data: { token, admin: { id: admin.id, email: admin.email, name: admin.name } } });
  })
);

// Verify a token is still valid (used by the dashboard on load).
router.get("/me", requireAdmin, (req, res) => {
  res.json({ ok: true, data: { email: req.admin.email } });
});

export default router;
