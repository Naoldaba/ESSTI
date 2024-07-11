/* Lightweight site search. Indexes static pages/sections and, when the API is
   reachable, published news. Opens from the header search button (#search-btn)
   or the "/" key. Depends on components.js (button) and optionally api.js. */
(function () {
  "use strict";

  const INDEX = [
    { title: "Home", url: "index.html", text: "ethiopian space science technology institute essti about vision mission" },
    { title: "About ESSTI", url: "index.html#about", text: "about establishment council space council objectives aerospace" },
    { title: "Planets", url: "planet.html", text: "mercury venus earth mars jupiter saturn uranus neptune solar system orbit compare" },
    { title: "Research", url: "research.html", text: "astronomy astrophysics remote sensing geospatial aerospace engineering satellite technology data computing" },
    { title: "Projects & Missions", url: "projects.html", text: "etrss-1 et-smart-rss entoto observatory ground stations cubesat satellites missions" },
    { title: "Education & Outreach", url: "education.html", text: "graduate programs training internships school outreach stargazing partnerships" },
    { title: "News & Events", url: "news.html", text: "news events announcements countdown" },
    { title: "Gallery", url: "gallery.html", text: "gallery images photos milky way sun planets" },
    { title: "Contact Us", url: "contact.html", text: "contact address email phone message addis ababa" },
    { title: "Register", url: "registration.html", text: "register membership sign up" },
  ];

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );

  let overlay, input, results, extra = [];

  function build() {
    overlay = document.createElement("div");
    overlay.className = "search-overlay";
    overlay.innerHTML = `
      <div class="search-panel" role="dialog" aria-label="Site search">
        <input type="search" class="search-input" placeholder="Search the site…" aria-label="Search">
        <ul class="search-results"></ul>
      </div>`;
    document.body.appendChild(overlay);
    input = overlay.querySelector(".search-input");
    results = overlay.querySelector(".search-results");

    input.addEventListener("input", () => render(input.value));
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
      if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) {
        e.preventDefault(); open();
      }
    });

    // Pull news titles into the index if the API client is present.
    if (window.esstiApi) {
      esstiApi.listNews("?limit=50").then((items) => {
        extra = items.map((n) => ({
          title: n.title,
          url: "news.html",
          text: (n.summary || "") + " " + (n.category || "") + " news event",
        }));
      }).catch(() => {});
    }
  }

  function open() { overlay.classList.add("open"); input.value = ""; render(""); input.focus(); }
  function close() { overlay.classList.remove("open"); }

  function render(q) {
    const query = q.trim().toLowerCase();
    if (!query) {
      results.innerHTML = `<li class="search-hint">Type to search pages, research, projects, and news.</li>`;
      return;
    }
    const pool = INDEX.concat(extra);
    const hits = pool.filter(
      (e) => e.title.toLowerCase().includes(query) || e.text.toLowerCase().includes(query)
    ).slice(0, 10);
    results.innerHTML = hits.length
      ? hits.map((h) => `<li><a href="${esc(h.url)}">${esc(h.title)}</a></li>`).join("")
      : `<li class="search-hint">No matches for “${esc(q)}”.</li>`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    build();
    // The header is injected by components.js on DOMContentLoaded too; bind via delegation.
    document.addEventListener("click", (e) => {
      if (e.target.closest("#search-btn")) open();
    });
  });
})();
