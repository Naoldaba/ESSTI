/* ESSTI admin dashboard logic. Depends on api.js (window.esstiApi). */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"]/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
    );
  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : "");

  const loginView = $("login-view");
  const dashView = $("dash-view");

  function showDash(email) {
    loginView.hidden = true;
    dashView.hidden = false;
    if (email) $("who").textContent = email;
    loadAll();
  }
  function showLogin() {
    dashView.hidden = true;
    loginView.hidden = false;
  }

  // ---- Auth ----
  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("login-msg");
    msg.textContent = "";
    msg.className = "msg";
    try {
      const { token, admin } = await esstiApi.login(
        $("login-email").value.trim(),
        $("login-password").value
      );
      esstiApi.saveToken(token);
      showDash(admin.email);
    } catch (err) {
      msg.textContent = err.message;
      msg.className = "msg error";
    }
  });

  $("logout-btn").addEventListener("click", () => {
    esstiApi.clearToken();
    showLogin();
  });

  // ---- Tabs ----
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $("panel-" + btn.dataset.tab).classList.add("active");
    });
  });

  // ---- Loaders ----
  async function loadAll() {
    loadNews(); loadRegistrations(); loadMessages(); loadSubscribers();
  }

  async function loadNews() {
    try {
      const items = await esstiApi.listNews("?limit=100");
      $("news-rows").innerHTML = items
        .map(
          (n) => `<tr>
            <td>${esc(n.title)}</td>
            <td>${esc(n.category)}</td>
            <td><span class="pill ${n.published === false ? "no" : "yes"}">${n.published === false ? "No" : "Yes"}</span></td>
            <td class="row-actions">
              <button class="btn btn-outline" data-edit='${esc(JSON.stringify(n))}'>Edit</button>
              <button class="btn danger" data-del="${n.id}">Delete</button>
            </td></tr>`
        )
        .join("") || `<tr><td colspan="4">No items yet.</td></tr>`;

      $("news-rows").querySelectorAll("[data-del]").forEach((b) =>
        b.addEventListener("click", () => deleteNews(b.dataset.del))
      );
      $("news-rows").querySelectorAll("[data-edit]").forEach((b) =>
        b.addEventListener("click", () => fillNewsForm(JSON.parse(b.dataset.edit)))
      );
    } catch (err) {
      handleAuthError(err);
    }
  }

  async function loadRegistrations() {
    try {
      const rows = await esstiApi.listRegistrations();
      $("reg-rows").innerHTML = rows
        .map((r) => `<tr><td>${esc(r.first_name)} ${esc(r.last_name)}</td><td>${esc(r.email)}</td><td>${esc(r.interest)}</td><td>${fmtDate(r.created_at)}</td></tr>`)
        .join("") || `<tr><td colspan="4">No registrations.</td></tr>`;
    } catch (err) { handleAuthError(err); }
  }

  async function loadMessages() {
    try {
      const rows = await esstiApi.listMessages();
      $("msg-rows").innerHTML = rows
        .map(
          (m) => `<tr>
            <td>${esc(m.name)}<br><small>${esc(m.email)}</small></td>
            <td>${esc(m.subject)}</td>
            <td>${esc(m.message)}</td>
            <td><button class="btn btn-outline" data-toggle="${m.id}" data-handled="${m.handled}">
              <span class="pill ${m.handled ? "yes" : "no"}">${m.handled ? "Yes" : "No"}</span></button></td>
          </tr>`
        )
        .join("") || `<tr><td colspan="4">No messages.</td></tr>`;
      $("msg-rows").querySelectorAll("[data-toggle]").forEach((b) =>
        b.addEventListener("click", async () => {
          await esstiApi.setMessageHandled(b.dataset.toggle, b.dataset.handled !== "true");
          loadMessages();
        })
      );
    } catch (err) { handleAuthError(err); }
  }

  async function loadSubscribers() {
    try {
      const rows = await esstiApi.listSubscribers();
      $("sub-rows").innerHTML = rows
        .map((s) => `<tr><td>${esc(s.email)}</td><td>${fmtDate(s.created_at)}</td></tr>`)
        .join("") || `<tr><td colspan="2">No subscribers.</td></tr>`;
    } catch (err) { handleAuthError(err); }
  }

  // ---- News form (create / edit) ----
  const newsForm = $("news-form");
  function resetNewsForm() {
    newsForm.reset();
    $("news-id").value = "";
    $("news-published").checked = true;
    $("news-form-title").textContent = "Add news / event";
    $("news-cancel").hidden = true;
  }
  function fillNewsForm(n) {
    $("news-id").value = n.id;
    $("news-title").value = n.title || "";
    $("news-summary").value = n.summary || "";
    $("news-body").value = n.body || "";
    $("news-image").value = n.image_url || "";
    $("news-category").value = n.category || "news";
    $("news-date").value = n.event_date ? String(n.event_date).slice(0, 10) : "";
    $("news-published").checked = n.published !== false;
    $("news-form-title").textContent = "Edit item #" + n.id;
    $("news-cancel").hidden = false;
    newsForm.scrollIntoView({ behavior: "smooth" });
  }
  $("news-cancel").addEventListener("click", resetNewsForm);

  newsForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("news-msg");
    msg.textContent = ""; msg.className = "msg";
    const payload = {
      title: $("news-title").value.trim(),
      summary: $("news-summary").value.trim(),
      body: $("news-body").value.trim(),
      image_url: $("news-image").value.trim(),
      category: $("news-category").value,
      event_date: $("news-date").value || "",
      published: $("news-published").checked,
    };
    try {
      const id = $("news-id").value;
      if (id) await esstiApi.updateNews(id, payload);
      else await esstiApi.createNews(payload);
      msg.textContent = "Saved."; msg.className = "msg ok";
      resetNewsForm();
      loadNews();
    } catch (err) {
      msg.textContent = err.message + (err.details ? " (" + err.details.map((d) => d.message).join(", ") + ")" : "");
      msg.className = "msg error";
    }
  });

  async function deleteNews(id) {
    if (!confirm("Delete this item?")) return;
    try { await esstiApi.deleteNews(id); loadNews(); }
    catch (err) { handleAuthError(err); }
  }

  function handleAuthError(err) {
    if (err.status === 401) { esstiApi.clearToken(); showLogin(); }
    else console.error(err);
  }

  // ---- Boot: if we have a token, verify and go straight to the dashboard ----
  document.addEventListener("DOMContentLoaded", async () => {
    if (!esstiApi.hasToken()) return showLogin();
    try {
      const me = await esstiApi.me();
      showDash(me.email);
    } catch {
      esstiApi.clearToken();
      showLogin();
    }
  });
})();
