/* Data-driven planets page: animated solar-system explorer, per-planet
   sections, and a compare tool. Reads data/planets.json.
   Requires the page to be served over http(s) (fetch can't read file://). */

(function () {
  "use strict";

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );

  function renderExplorer(root, planets) {
    const orbits = planets
      .map((p, i) => {
        const r = 70 + i * 34; // visual orbit radius in px
        const duration = 8 + i * 6; // seconds per revolution
        return `
          <div class="orbit" style="--r:${r}px;--dur:${duration}s">
            <button class="planet-dot" style="--c:${p.color};--sz:${Math.max(10, p.size * 0.6)}px"
              data-target="${p.id}" title="${esc(p.name)}" aria-label="Go to ${esc(p.name)}"></button>
          </div>`;
      })
      .join("");
    root.innerHTML = `
      <div class="solar">
        <div class="sun" title="Sun"></div>
        ${orbits}
      </div>
      <p class="solar-hint">Tap a planet to jump to it. Orbits are illustrative, not to scale.</p>`;

    root.querySelectorAll(".planet-dot").forEach((dot) =>
      dot.addEventListener("click", () => {
        const el = document.getElementById(dot.dataset.target);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      })
    );
  }

  function renderSections(root, planets) {
    root.innerHTML = planets
      .map(
        (p) => `
        <section class="bg" id="${p.id}">
          <div class="narative">
            <h1>${esc(p.name)}</h1>
            ${p.narrative.map((t) => `<p>${esc(t)}</p>`).join("")}
          </div>
          <div class="concise">
            <h2>${esc(p.name).toUpperCase()} FACTS</h2>
            <ul>${p.facts
              .map((f) => `<li><span>${esc(f.label)}: </span>${esc(f.value)}</li>`)
              .join("")}</ul>
          </div>
        </section>`
      )
      .join("");
  }

  function renderCompare(root, planets) {
    const opts = (sel) =>
      planets
        .map((p) => `<option value="${p.id}"${p.id === sel ? " selected" : ""}>${esc(p.name)}</option>`)
        .join("");
    root.innerHTML = `
      <div class="container">
        <h2>Compare planets</h2>
        <div class="compare-controls">
          <select id="cmp-a" aria-label="First planet">${opts("earth")}</select>
          <span>vs</span>
          <select id="cmp-b" aria-label="Second planet">${opts("jupiter")}</select>
        </div>
        <div id="cmp-table"></div>
      </div>`;

    const byId = Object.fromEntries(planets.map((p) => [p.id, p]));
    const rows = [
      ["Diameter", (p) => p.diameterKm.toLocaleString() + " km"],
      ["Distance from Sun", (p) => p.au + " AU"],
      ["Orbit (year)", (p) => p.orbitDays.toLocaleString() + " Earth days"],
      ["Day length", (p) => p.dayHours.toLocaleString() + " hours"],
      ["Moons", (p) => String(p.moons)],
    ];
    const draw = () => {
      const a = byId[root.querySelector("#cmp-a").value];
      const b = byId[root.querySelector("#cmp-b").value];
      root.querySelector("#cmp-table").innerHTML = `
        <table class="compare-table">
          <thead><tr><th></th><th>${esc(a.name)}</th><th>${esc(b.name)}</th></tr></thead>
          <tbody>${rows
            .map((r) => `<tr><th>${r[0]}</th><td>${esc(r[1](a))}</td><td>${esc(r[1](b))}</td></tr>`)
            .join("")}</tbody>
        </table>`;
    };
    root.querySelector("#cmp-a").addEventListener("change", draw);
    root.querySelector("#cmp-b").addEventListener("change", draw);
    draw();
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const explorer = document.getElementById("solar-explorer");
    const sections = document.getElementById("planet-sections");
    const compare = document.getElementById("planet-compare");
    const jump = document.getElementById("planet-jump");
    if (!sections) return;

    try {
      const res = await fetch("data/planets.json");
      const planets = await res.json();

      if (jump)
        jump.innerHTML = planets
          .map((p) => `<a href="#${p.id}">${esc(p.name)}</a>`)
          .join("");
      if (explorer) renderExplorer(explorer, planets);
      renderSections(sections, planets);
      if (compare) renderCompare(compare, planets);
    } catch (err) {
      sections.innerHTML = `<p style="padding:120px 20px;text-align:center;color:#ff6b6b">
        Couldn't load planet data. If you opened this file directly, serve the site over http
        (e.g. <code>npx serve client</code>).</p>`;
    }
  });
})();
