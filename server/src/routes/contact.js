import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { asyncHandler } from "../middleware/error.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("A valid email is required").max(200),
  subject: z.string().trim().max(200).optional().or(z.literal("")),
  message: z.string().trim().min(5, "Message is too short").max(5000),
});

// Public: send a contact message.
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = schema.parse(req.body);
    const { rows } = await query(
      `INSERT INTO contact_messages (name, email, subject, message)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [data.name, data.email.toLowerCase(), data.subject || null, data.message]
    );
    res.status(201).json({ ok: true, data: { id: rows[0].id } });
  })
);

// Admin: list messages.
router.get(
  "/",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      "SELECT id, name, email, subject, message, handled, created_at FROM contact_messages ORDER BY created_at DESC"
    );
    res.json({ ok: true, data: rows });
  })
);

// Admin: mark a message handled/unhandled.
router.patch(
  "/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const handled = Boolean(req.body.handled);
    const { rows } = await query(
      "UPDATE contact_messages SET handled = $1 WHERE id = $2 RETURNING id, handled",
      [handled, Number(req.params.id)]
    );
    if (!rows.length) return res.status(404).json({ ok: false, error: "Not found" });
    res.json({ ok: true, data: rows[0] });
  })
);

export default router;
