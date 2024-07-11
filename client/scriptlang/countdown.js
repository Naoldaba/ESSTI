/* Shows a countdown to the next upcoming event in #event-countdown.
   Pulls events from the API and picks the nearest future event_date. */
(function () {
  "use strict";
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );

  function parts(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return {
      d: Math.floor(s / 86400),
      h: Math.floor((s % 86400) / 3600),
      m: Math.floor((s % 3600) / 60),
      s: s % 60,
    };
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const box = document.getElementById("event-countdown");
    if (!box) return;
    let event;
    try {
      const events = await esstiApi.listNews("?category=event&limit=50");
      const now = Date.now();
      event = events
        .filter((e) => e.event_date && new Date(e.event_date).getTime() >= now)
        .sort((a, b) => new Date(a.event_date) - new Date(b.event_date))[0];
    } catch {
      return box.remove();
    }
    if (!event) return box.remove();

    const target = new Date(event.event_date).getTime();
    const unit = (n, label) => `<div class="cd-unit"><span>${String(n).padStart(2, "0")}</span><small>${label}</small></div>`;

    const tick = () => {
      const p = parts(target - Date.now());
      box.innerHTML = `
        <p class="cd-label">Next event · ${esc(event.title)}</p>
        <div class="cd-grid">
          ${unit(p.d, "days")}${unit(p.h, "hrs")}${unit(p.m, "min")}${unit(p.s, "sec")}
        </div>`;
    };
    tick();
    setInterval(tick, 1000);
  });
})();
