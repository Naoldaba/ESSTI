/* ESSTI — scroll-reveal animations + back-to-top.
   Nav and theme live in components.js. */

(function () {
  "use strict";

  // Reveal elements with .hiddenx / .hiddeny as they enter the viewport.
  const revealTargets = document.querySelectorAll(".hiddenx, .hiddeny");
  if ("IntersectionObserver" in window && revealTargets.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("show", entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    // No IO support (or nothing to reveal): show everything.
    revealTargets.forEach((el) => el.classList.add("show"));
  }

  // Reading-progress bar across the top of the page.
  const progress = document.createElement("div");
  progress.className = "read-progress";
  document.body.appendChild(progress);
  const updateProgress = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Back-to-top button (created once, shown after scrolling down).
  const toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.type = "button";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  document.body.appendChild(toTop);
  toTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );
  window.addEventListener("scroll", () => {
    toTop.classList.toggle("visible", window.scrollY > 500);
  });
})();
