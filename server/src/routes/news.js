import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool.js";
import { asyncHandler } from "../middleware/error.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

const slugify = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);

const newsSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  summary: z.string().trim().max(500).optional().or(z.literal("")),
  body: z.string().trim().min(1, "Body is required"),
  image_url: z.string().trim().url("image_url must be a URL").max(500).optional().or(z.literal("")),
  category: z.enum(["news", "event"]).default("news"),
  published: z.boolean().default(true),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD").optional().or(z.literal("")),
});

// Public: list published news/events. Optional ?category=news|event & ?limit=
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const params = [];
    let where = "WHERE published = true";
    if (req.query.category === "news" || req.query.category === "event") {
      params.push(req.query.category);
      where += ` AND category = $${params.length}`;
    }
    params.push(limit);
    const { rows } = await query(
      `SELECT id, title, slug, summary, body, image_url, category, event_date, created_at
       FROM news ${where} ORDER BY created_at DESC LIMIT $${params.length}`,
      params
    );
    res.json({ ok: true, data: rows });
  })
);

// Public: single item by slug or numeric id.
router.get(
  "/:idOrSlug",
  asyncHandler(async (req, res) => {
    const key = req.params.idOrSlug;
    const byId = /^\d+$/.test(key);
    const { rows } = await query(
      `SELECT id, title, slug, summary, body, image_url, category, published, event_date, created_at, updated_at
       FROM news WHERE ${byId ? "id = $1" : "slug = $1"}`,
      [byId ? Number(key) : key]
    );
    if (!rows.length) return res.status(404).json({ ok: false, error: "Not found" });
    res.json({ ok: true, data: rows[0] });
  })
);

// Admin: create.
router.post(
  "/",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const d = newsSchema.parse(req.body);
    const slug = slugify(d.title) + "-" + Date.now().toString(36);
    const { rows } = await query(
      `INSERT INTO news (title, slug, summary, body, image_url, category, published, event_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [d.title, slug, d.summary || null, d.body, d.image_url || null, d.category, d.published, d.event_date || null]
    );
    res.status(201).json({ ok: true, data: rows[0] });
  })
);

// Admin: update.
router.put(
  "/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const d = newsSchema.parse(req.body);
    const { rows } = await query(
      `UPDATE news SET title=$1, summary=$2, body=$3, image_url=$4, category=$5,
         published=$6, event_date=$7, updated_at=now()
       WHERE id=$8 RETURNING *`,
      [d.title, d.summary || null, d.body, d.image_url || null, d.category, d.published, d.event_date || null, Number(req.params.id)]
    );
    if (!rows.length) return res.status(404).json({ ok: false, error: "Not found" });
    res.json({ ok: true, data: rows[0] });
  })
);

// Admin: delete.
router.delete(
  "/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { rowCount } = await query("DELETE FROM news WHERE id = $1", [Number(req.params.id)]);
    if (!rowCount) return res.status(404).json({ ok: false, error: "Not found" });
    res.json({ ok: true, data: { deleted: true } });
  })
);

export default router;
