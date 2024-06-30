import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

import { notFound, errorHandler } from "./middleware/error.js";
import authRoutes from "./routes/auth.js";
import registrationRoutes from "./routes/registrations.js";
import contactRoutes from "./routes/contact.js";
import newsletterRoutes from "./routes/newsletter.js";
import newsRoutes from "./routes/news.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.set("trust proxy", 1);
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// CORS — allow the configured static-site origins.
const origins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: origins.length ? origins : true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);

// Rate-limit public write endpoints to curb spam/abuse.
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: "Too many requests, please try again later." },
});

app.get("/api/health", (req, res) => res.json({ ok: true, data: { status: "up" } }));

app.use("/api/auth", authRoutes);
app.use("/api/registrations", writeLimiter, registrationRoutes);
app.use("/api/contact", writeLimiter, contactRoutes);
app.use("/api/newsletter", writeLimiter, newsletterRoutes);
app.use("/api/news", newsRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`ESSTI API listening on http://localhost:${PORT}`);
});
