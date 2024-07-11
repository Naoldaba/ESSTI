/* Renders data/projects.json into #projects-list. */
(function () {
  "use strict";
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );

  document.addEventListener("DOMContentLoaded", async () => {
    const list = document.getElementById("projects-list");
    if (!list) return;
    try {
      const res = await fetch("data/projects.json");
      const items = await res.json();
      list.innerHTML = items
        .map(
          (p) => `<article class="card">
            <h3><i class="fa-solid ${esc(p.icon)}"></i> ${esc(p.title)}
              ${p.year ? `<span style="color:var(--text-muted);font-size:1.4rem">· ${esc(p.year)}</span>` : ""}</h3>
            <p>${esc(p.body)}</p>
          </article>`
        )
        .join("");
    } catch {
      list.innerHTML = `<p style="color:#ff6b6b">Couldn't load projects. Serve the site over http (e.g. <code>npx serve client</code>).</p>`;
    }
  });
})();
