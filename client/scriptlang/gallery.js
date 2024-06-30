/* Simple accessible lightbox for the gallery page. */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const imgs = Array.from(document.querySelectorAll(".gallery img"));
    if (!imgs.length) return;

    const box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML =
      '<button class="lb-close" aria-label="Close">&times;</button>' +
      '<button class="lb-prev" aria-label="Previous">&#8249;</button>' +
      '<img alt=""><button class="lb-next" aria-label="Next">&#8250;</button>';
    document.body.appendChild(box);
    const lbImg = box.querySelector("img");
    let i = 0;

    const show = (n) => {
      i = (n + imgs.length) % imgs.length;
      lbImg.src = imgs[i].src;
      lbImg.alt = imgs[i].alt;
      box.classList.add("open");
    };
    const close = () => box.classList.remove("open");

    imgs.forEach((img, n) => {
      img.style.cursor = "zoom-in";
      img.addEventListener("click", () => show(n));
    });
    box.querySelector(".lb-close").addEventListener("click", close);
    box.querySelector(".lb-prev").addEventListener("click", () => show(i - 1));
    box.querySelector(".lb-next").addEventListener("click", () => show(i + 1));
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    document.addEventListener("keydown", (e) => {
      if (!box.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(i + 1);
      if (e.key === "ArrowLeft") show(i - 1);
    });
  });
})();
