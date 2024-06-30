/* Renders news/events from the API into #news-list. Depends on api.js. */

(function () {
  "use strict";

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );
  const fmt = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "");

  function card(n) {
    const img = n.image_url
      ? `<img src="${esc(n.image_url)}" alt="${esc(n.title)}" loading="lazy" style="width:100%;height:170px;object-fit:cover;border-radius:8px;margin-bottom:12px">`
      : "";
    const when = n.category === "event" && n.event_date ? fmt(n.event_date) : fmt(n.created_at);
    const tag = `<span class="pill" style="background:var(--brand-orange);color:#fff;padding:2px 10px;border-radius:999px;font-size:1.2rem">${esc(n.category)}</span>`;
    return `<article class="card">
      ${img}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
        ${tag}<time style="color:var(--text-muted);font-size:1.3rem">${esc(when)}</time>
      </div>
      <h3>${esc(n.title)}</h3>
      <p>${esc(n.summary || n.body.slice(0, 160))}${(!n.summary && n.body.length > 160) ? "…" : ""}</p>
    </article>`;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const list = document.getElementById("news-list");
    if (!list) return;
    list.innerHTML = `<p style="color:var(--text-muted)">Loading…</p>`;
    try {
      const items = await esstiApi.listNews("?limit=50");
      list.innerHTML = items.length
        ? items.map(card).join("")
        : `<p style="color:var(--text-muted)">No news yet. Check back soon.</p>`;
    } catch (err) {
      list.innerHTML = `<p style="color:#ff6b6b">Couldn't load news: ${esc(err.message)}</p>`;
    }
  });
})();
