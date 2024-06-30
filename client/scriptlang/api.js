/* ESSTI API client — thin wrapper around fetch.
   Override the base URL by setting window.ESSTI_API_BASE before this loads,
   or with ?api=<url> in the page URL (handy for testing against a remote API). */

(function (global) {
  "use strict";

  const params = new URLSearchParams(location.search);
  const BASE =
    params.get("api") ||
    global.ESSTI_API_BASE ||
    "http://localhost:4000/api";

  const TOKEN_KEY = "essti-admin-token";

  async function request(path, { method = "GET", body, auth = false } = {}) {
    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (auth) {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) headers["Authorization"] = "Bearer " + token;
    }
    let res;
    try {
      res = await fetch(BASE + path, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new Error("Could not reach the server. Is the API running?");
    }
    let data = null;
    try { data = await res.json(); } catch { /* no body */ }
    if (!res.ok || (data && data.ok === false)) {
      const msg = (data && data.error) || `Request failed (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      err.details = data && data.details;
      throw err;
    }
    return data ? data.data : null;
  }

  global.esstiApi = {
    base: BASE,
    // public
    register: (payload) => request("/registrations", { method: "POST", body: payload }),
    contact: (payload) => request("/contact", { method: "POST", body: payload }),
    subscribe: (email) => request("/newsletter", { method: "POST", body: { email } }),
    listNews: (query = "") => request("/news" + query),
    getNews: (idOrSlug) => request("/news/" + encodeURIComponent(idOrSlug)),
    // auth
    login: (email, password) => request("/auth/login", { method: "POST", body: { email, password } }),
    me: () => request("/auth/me", { auth: true }),
    // admin
    listRegistrations: () => request("/registrations", { auth: true }),
    listMessages: () => request("/contact", { auth: true }),
    setMessageHandled: (id, handled) => request("/contact/" + id, { method: "PATCH", body: { handled }, auth: true }),
    listSubscribers: () => request("/newsletter", { auth: true }),
    createNews: (payload) => request("/news", { method: "POST", body: payload, auth: true }),
    updateNews: (id, payload) => request("/news/" + id, { method: "PUT", body: payload, auth: true }),
    deleteNews: (id) => request("/news/" + id, { method: "DELETE", auth: true }),
    // token helpers
    saveToken: (t) => localStorage.setItem(TOKEN_KEY, t),
    clearToken: () => localStorage.removeItem(TOKEN_KEY),
    hasToken: () => Boolean(localStorage.getItem(TOKEN_KEY)),
  };
})(window);
