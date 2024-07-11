/* ESSTI shared layout — injects a single header + footer into every page.
   Add <div id="site-header"></div> and <div id="site-footer"></div> to a page,
   set <body data-page="home|planets|news|..."> to highlight the active link. */

(function () {
  "use strict";

  const NAV = [
    { href: "index.html", label: "Home", page: "home" },
    { href: "index.html#about", label: "About", page: "about" },
    { href: "planet.html", label: "Planets", page: "planets" },
    { href: "research.html", label: "Research", page: "research" },
    { href: "projects.html", label: "Projects", page: "projects" },
    { href: "education.html", label: "Education", page: "education" },
    { href: "news.html", label: "News", page: "news" },
    { href: "gallery.html", label: "Gallery", page: "gallery" },
    { href: "contact.html", label: "Contact", page: "contact" },
  ];

  const current = document.body.getAttribute("data-page") || "";

  const navLinks = (dropdown) =>
    NAV.map((n) => {
      const active = n.page === current ? ' aria-current="page"' : "";
      const click = dropdown ? ' data-close-nav' : "";
      return `<li><a href="${n.href}"${active}${click}>${n.label}</a></li>`;
    }).join("");

  function renderHeader() {
    const el = document.getElementById("site-header");
    if (!el) return;
    el.innerHTML = `
      <header class="site-header">
        <a class="brand" href="index.html" aria-label="ESSTI home">
          <img src="images/logo.jpg" alt="ESSTI logo">
          <span>ESSTI</span>
        </a>
        <nav class="site-nav" aria-label="Primary">
          <ul>${navLinks(false)}</ul>
        </nav>
        <div class="header-actions">
          <button class="theme-toggle" id="search-btn" type="button" aria-label="Search" title="Search"><i class="fa-solid fa-magnifying-glass"></i></button>
          <a class="btn" href="registration.html">Register</a>
          <button class="theme-toggle" type="button" aria-label="Toggle light and dark theme" title="Toggle theme">◐</button>
          <button class="nav-toggler" type="button" aria-expanded="false" aria-controls="nav-drop" aria-label="Open menu">
            <i class="fas fa-bars"></i>
          </button>
        </div>
      </header>
      <div class="nav-drop" id="nav-drop"><ul>${navLinks(true)}</ul></div>`;

    wireNav();
    wireTheme(el.querySelector(".theme-toggle"));
  }

  function wireNav() {
    const toggler = document.querySelector(".nav-toggler");
    const drop = document.getElementById("nav-drop");
    if (!toggler || !drop) return;

    const close = () => {
      drop.classList.remove("open");
      toggler.setAttribute("aria-expanded", "false");
      toggler.innerHTML = '<i class="fas fa-bars"></i>';
    };
    const open = () => {
      drop.classList.add("open");
      toggler.setAttribute("aria-expanded", "true");
      toggler.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    };

    toggler.addEventListener("click", () =>
      drop.classList.contains("open") ? close() : open()
    );
    drop.querySelectorAll("[data-close-nav]").forEach((a) =>
      a.addEventListener("click", close)
    );
    document.addEventListener("keydown", (e) => e.key === "Escape" && close());
  }

  function wireTheme(btn) {
    const KEY = "essti-theme";
    const apply = (t) => {
      document.documentElement.setAttribute("data-theme", t);
      if (btn) btn.textContent = t === "light" ? "☾" : "☀";
    };
    const saved = localStorage.getItem(KEY) ||
      (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light" : "dark");
    apply(saved);
    if (btn)
      btn.addEventListener("click", () => {
        const next =
          document.documentElement.getAttribute("data-theme") === "light"
            ? "dark" : "light";
        localStorage.setItem(KEY, next);
        apply(next);
      });
  }

  function renderFooter() {
    const el = document.getElementById("site-footer");
    if (!el) return;
    el.innerHTML = `
      <footer class="site-footer">
        <div class="container cols">
          <div>
            <h3>Vision</h3>
            <p>To see Ethiopia benefiting from space science and technology development
               and contributing to the growth of the sector.</p>
          </div>
          <div>
            <h3>Mission</h3>
            <p>Contribute to the national economy through research, services, and training
               in space science, astronomy and astrophysics, remote sensing, aeronautics,
               and international collaboration.</p>
          </div>
          <div>
            <h3>Explore</h3>
            <p>
              <a href="research.html">Research</a> · <a href="projects.html">Projects</a><br>
              <a href="education.html">Education</a> · <a href="news.html">News</a><br>
              <a href="contact.html">Contact us</a>
            </p>
          </div>
          <div>
            <h3>Follow</h3>
            <div class="socials">
              <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="#" aria-label="X (Twitter)"><i class="fa-brands fa-x-twitter"></i></a>
              <a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
              <a href="#" aria-label="LinkedIn"><i class="fa-brands fa-linkedin"></i></a>
            </div>
          </div>
        </div>
        <p class="copyright">
          Space Science &amp; Geospatial Institute · © <span id="year"></span> ESSTI. All rights reserved.
        </p>
      </footer>`;
    const y = el.querySelector("#year");
    if (y) y.textContent = new Date().getFullYear();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
  });
})();
