const BASE = "/api/tasks";

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const text = await res.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch (e) { body = text; }
  if (!res.ok) {
    const err = (body && body.error) ? body.error : `HTTP ${res.status}`;
    throw new Error(err);
  }
  return body;
}

export const Api = {
  list: () => request(BASE),
  create: (payload) => request(BASE, { method: "POST", body: JSON.stringify(payload) }),
  update: (id, payload) => request(`${BASE}/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  remove: (id) => request(`${BASE}/${id}`, { method: "DELETE" }),
};
