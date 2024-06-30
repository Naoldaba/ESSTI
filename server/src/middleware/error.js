import { ZodError } from "zod";

// Wrap async route handlers so thrown errors reach the error middleware.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function notFound(req, res) {
  res.status(404).json({ ok: false, error: "Not found" });
}

// Central error handler. Must keep 4 args for Express to treat it as such.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      ok: false,
      error: "Validation failed",
      details: err.errors.map((e) => ({ field: e.path.join("."), message: e.message })),
    });
  }

  // Unique-violation from PostgreSQL
  if (err.code === "23505") {
    return res.status(409).json({ ok: false, error: "That record already exists." });
  }

  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    ok: false,
    error: status === 500 ? "Internal server error" : err.message,
  });
}
