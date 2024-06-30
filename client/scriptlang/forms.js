/* ESSTI — wires public forms (registration, contact, newsletter) to the API.
   Each form opts in with data-essti-form="register|contact|newsletter" and
   shows status in an element with [data-form-status]. */

(function () {
  "use strict";

  function status(form, msg, kind) {
    let el = form.querySelector("[data-form-status]");
    if (!el) {
      el = document.createElement("p");
      el.setAttribute("data-form-status", "");
      form.appendChild(el);
    }
    el.textContent = msg;
    el.className = "form-status " + (kind || "");
  }

  function fields(form) {
    const out = {};
    new FormData(form).forEach((v, k) => (out[k] = typeof v === "string" ? v.trim() : v));
    return out;
  }

  async function handle(form, kind, submit) {
    const btn = form.querySelector('[type="submit"]');
    const label = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
    status(form, "", "");
    try {
      await submit(fields(form));
      form.reset();
      status(form, successMsg(kind), "ok");
    } catch (err) {
      status(form, err.message || "Something went wrong.", "error");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = label; }
    }
  }

  function successMsg(kind) {
    if (kind === "register") return "Thanks! Your registration has been received.";
    if (kind === "contact") return "Thanks! Your message has been sent.";
    if (kind === "newsletter") return "You're subscribed. Welcome aboard!";
    return "Done.";
  }

  const handlers = {
    register: (data) => esstiApi.register(data),
    contact: (data) => esstiApi.contact(data),
    newsletter: (data) => esstiApi.subscribe(data.email),
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-essti-form]").forEach((form) => {
      const kind = form.getAttribute("data-essti-form");
      if (!handlers[kind]) return;
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        handle(form, kind, handlers[kind]);
      });
    });
  });
})();
