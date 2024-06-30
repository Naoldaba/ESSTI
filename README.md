# ESSTI Website

Website for the **Ethiopian Space Science and Technology Institute** — a static
frontend plus a Node/Express + PostgreSQL backend.

```
ESSTI/
  client/   Static site (HTML/CSS/vanilla JS)
  server/   REST API (Node + Express + PostgreSQL)
  docs/     Implementation plan
```

## Run the frontend
The client is fully static. Serve the `client/` folder with any static server, e.g.:

```bash
cd client
npx serve .          # or: python -m http.server 5500
```

Then open the printed URL. The site works on its own; features that talk to the
API (forms, news, admin) need the server running.

## Run the backend
See [`server/README.md`](server/README.md) for full setup. In short:

```bash
cd server
npm install
cp .env.example .env     # edit DATABASE_URL, JWT_SECRET, ADMIN_* 
npm run migrate          # create tables
npm run seed             # create the admin account + sample news
npm run dev              # start API on http://localhost:4000
```

The frontend calls `http://localhost:4000/api` by default. Override per-page with
`?api=<url>` or by setting `window.ESSTI_API_BASE`.

## Features
- Shared header/footer + light/dark theme (injected by `scriptlang/components.js`)
- Pages: Home, Planets, Research, Projects, Education, News, Gallery, Contact, Register
- Working forms (registration, contact, newsletter) backed by the API
- News/events served from the database
- Admin dashboard (`client/admin.html`) with JWT login to manage news and view submissions
