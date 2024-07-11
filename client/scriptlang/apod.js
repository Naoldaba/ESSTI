/* NASA Astronomy Picture of the Day widget. Fills #apod.
   Uses NASA's public DEMO_KEY by default; set window.NASA_API_KEY for your own. */
(function () {
  "use strict";
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );

  document.addEventListener("DOMContentLoaded", async () => {
    const box = document.getElementById("apod");
    if (!box) return;
    const key = window.NASA_API_KEY || "DEMO_KEY";
    try {
      const res = await fetch("https://api.nasa.gov/planetary/apod?api_key=" + key);
      if (!res.ok) throw new Error("NASA API unavailable");
      const d = await res.json();
      const media =
        d.media_type === "image"
          ? `<img src="${esc(d.url)}" alt="${esc(d.title)}" loading="lazy" decoding="async">`
          : `<iframe src="${esc(d.url)}" title="${esc(d.title)}" allowfullscreen loading="lazy"></iframe>`;
      box.innerHTML = `
        <div class="apod-media">${media}</div>
        <div class="apod-text">
          <p class="apod-kicker">NASA · Astronomy Picture of the Day</p>
          <h3>${esc(d.title)}</h3>
          <p>${esc((d.explanation || "").slice(0, 320))}${(d.explanation || "").length > 320 ? "…" : ""}</p>
          ${d.copyright ? `<p class="apod-credit">© ${esc(d.copyright.trim())}</p>` : ""}
        </div>`;
    } catch (err) {
      box.closest(".apod-section")?.remove(); // hide the section quietly if it fails
    }
  });
})();
