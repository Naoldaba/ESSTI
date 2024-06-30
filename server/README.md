# ESSTI Server

Backend API for the Ethiopian Space Science and Technology Institute website.
Node.js + Express + PostgreSQL.

## Prerequisites
- Node.js 18+ (tested on 22)
- PostgreSQL 13+ running locally or a connection string to a hosted instance

## Setup

```bash
cd server
npm install
cp .env.example .env        # then edit .env
```

Create the database (once), e.g.:

```bash
# using psql
createdb essti
# or inside psql:  CREATE DATABASE essti;
```

Edit `.env` — set `DATABASE_URL`, a strong `JWT_SECRET`, and `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

Apply the schema and seed the admin account:

```bash
npm run migrate
npm run seed
```

Run it:

```bash
npm run dev     # auto-reload (node --watch)
npm start       # production
```

The API starts on `http://localhost:4000` (override with `PORT`).

## API reference

Base URL: `/api`. All responses are JSON: `{ ok: true, data }` or `{ ok: false, error }`.

### Public
| Method | Path | Body | Purpose |
|--------|------|------|---------|
| GET  | `/health` | — | Liveness check |
| POST | `/registrations` | `first_name, last_name, email, interest?` | Submit registration |
| POST | `/contact` | `name, email, subject?, message` | Send contact message |
| POST | `/newsletter` | `email` | Subscribe (idempotent) |
| GET  | `/news` | `?category=news\|event&limit=` | List published items |
| GET  | `/news/:idOrSlug` | — | Single item |

### Auth
| Method | Path | Body | Purpose |
|--------|------|------|---------|
| POST | `/auth/login` | `email, password` | Get a JWT |
| GET  | `/auth/me` | — (Bearer token) | Verify token |

### Admin (require `Authorization: Bearer <token>`)
| Method | Path | Purpose |
|--------|------|---------|
| GET    | `/registrations` | List registrations |
| GET    | `/contact` | List messages |
| PATCH  | `/contact/:id` | `{ handled }` toggle |
| GET    | `/newsletter` | List subscribers |
| POST   | `/news` | Create news/event |
| PUT    | `/news/:id` | Update |
| DELETE | `/news/:id` | Delete |

News/event create & update body:
`title, body, summary?, image_url?, category(news|event), published(bool), event_date?(YYYY-MM-DD)`

## Notes
- Public write endpoints are rate-limited (30 requests / 15 min / IP).
- Set `CORS_ORIGIN` to the static site's origin(s), comma-separated.
- For a hosted DB that needs SSL, set `PGSSL=true`.
