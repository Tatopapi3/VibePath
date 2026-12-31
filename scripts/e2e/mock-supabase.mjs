// Minimal in-memory stand-in for Supabase (auth + the PostgREST calls VibePath makes), for Playwright runs. Never talks to a real project.
import http from "node:http";
import crypto from "node:crypto";

const PORT = Number(process.env.MOCK_PORT || 54399);
export const USER = { id: "11111111-1111-4111-8111-111111111111", aud: "authenticated", role: "authenticated", email: "ann@example.com", app_metadata: { provider: "email", providers: ["email"] }, user_metadata: { full_name: "Ann Tester" }, identities: [{ provider: "email" }], created_at: "2026-12-01T00:00:00Z" };
const db = { projects: [], versions: [], user_state: [], calls: [] };
// the free plan: same number and same rule as supabase/migrations/20261231000300_free_plan_project_limit.sql (soft-deleted ones do not count)
const FREE_LIMIT = Number(process.env.FREE_LIMIT || 3);
const liveCount = () => db.projects.filter((x) => !x.deleted_at).length;
const limitError = (res) => send(res, 400, { code: "P0001", message: "project_limit", hint: "Delete a project or upgrade your plan." });
const uuid = () => crypto.randomUUID();
const slug = () => uuid().replace(/-/g, "");
const now = () => new Date().toISOString();

function cors(res) {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-headers", "*");
  res.setHeader("access-control-allow-methods", "GET,POST,PATCH,DELETE,OPTIONS,PUT");
  res.setHeader("access-control-expose-headers", "*");
}
const send = (res, code, body, extra = {}) => { cors(res); res.writeHead(code, { "content-type": "application/json", ...extra }); res.end(body === undefined ? "" : JSON.stringify(body)); };

function filters(url) {
  const out = [];
  for (const [k, v] of url.searchParams) {
    if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(k)) continue;
    const m = /^(eq|is|lt|gt|neq)\.(.*)$/.exec(v);
    if (m) out.push([k, m[1], m[2]]);
  }
  return out;
}
const match = (row, fs) => fs.every(([k, op, v]) => {
  const x = row[k];
  if (op === "eq") return String(x) === v;
  if (op === "neq") return String(x) !== v;
  if (op === "is") return v === "null" ? x === null || x === undefined : String(x) === v;
  if (op === "lt") return x !== null && x !== undefined && String(x) < v;
  if (op === "gt") return x !== null && x !== undefined && String(x) > v;
  return true;
});
function project(row, sel) {
  if (!sel) return row;
  const out = {};
  for (const tok of sel.split(",")) {
    const alias = /^(\w+):(\w+)->(\w+)$/.exec(tok);
    if (alias) { out[alias[1]] = row[alias[2]] ? row[alias[2]][alias[3]] ?? null : null; continue; }
    if (tok === "*") return row;
    out[tok] = row[tok] ?? null;
  }
  return out;
}
const order = (rows, url) => {
  const o = url.searchParams.get("order");
  if (!o) return rows;
  const [col, dir] = o.split(".");
  return [...rows].sort((a, b) => (String(a[col]) < String(b[col]) ? -1 : String(a[col]) > String(b[col]) ? 1 : 0) * (dir === "desc" ? -1 : 1));
};
function newProject(p, hash, created) {
  const t = now();
  return { id: uuid(), owner_id: USER.id, title: p.title, prompt: p.prompt || "", language: p.language || "html", code: p.code, current_version: 1, curriculum: p.curriculum ?? null, progress: p.progress ?? {}, content_hash: hash ?? null, is_public: false, share_slug: slug(), deleted_at: null, created_at: created ?? t, updated_at: t };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (req.method === "OPTIONS") { cors(res); res.writeHead(204); return res.end(); }
  let body = ""; for await (const c of req) body += c;
  const json = body ? JSON.parse(body) : null;
  const p = url.pathname;
  db.calls.push(`${req.method} ${p}${url.search.slice(0, 80)}`);

  if (p === "/__state") return send(res, 200, db);
  if (p === "/__failnext") { db.failNext = true; return send(res, 200, { ok: true }); }
  // next n vp_save_version calls: another device saves first, then the call is refused (like losing the race n times in a row)
  if (p === "/__conflicts") { db.raceN = json.n || 0; return send(res, 200, { ok: true }); }
  if (p === "/__reset") { db.projects = []; db.versions = []; db.user_state = []; db.calls = []; return send(res, 200, { ok: true }); }
  if (p === "/__seed" && req.method === "POST") {
    for (const s of json.projects) {
      const row = newProject(s, s.hash, s.created_at);
      row.id = s.id || row.id; row.current_version = s.versions.length; row.code = s.versions[s.versions.length - 1].code; row.is_public = !!s.is_public; if (s.share_slug) row.share_slug = s.share_slug; row.updated_at = s.updated_at || row.updated_at;
      db.projects.push(row);
      s.versions.forEach((v, i) => db.versions.push({ project_id: row.id, version: i + 1, code: v.code, note: v.note || "", created_at: now() }));
    }
    return send(res, 200, { ok: true });
  }

  if (p === "/auth/v1/user") return send(res, 200, USER);
  if (p.startsWith("/auth/v1/token")) return send(res, 200, { access_token: "x.y.z", refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: USER });
  if (p.startsWith("/auth/v1/")) return send(res, 200, {});

  if (p === "/rest/v1/rpc/vp_create_project") {
    if (db.failNext) { db.failNext = false; return send(res, 500, { message: "boom", code: "XX000" }); }
    if (json.p_hash) { const dup = db.projects.find((x) => x.content_hash === json.p_hash); if (dup) return send(res, 200, dup); }
    if (liveCount() >= FREE_LIMIT) return limitError(res);
    const row = newProject({ title: json.p_title, prompt: json.p_prompt, language: json.p_language, code: json.p_code, curriculum: json.p_curriculum, progress: json.p_progress }, json.p_hash, json.p_created_at || undefined);
    db.projects.push(row);
    db.versions.push({ project_id: row.id, version: 1, code: json.p_code, note: json.p_note || "", created_at: now() });
    return send(res, 200, row);
  }
  if (p === "/rest/v1/rpc/vp_save_version") {
    const row = db.projects.find((x) => x.id === json.p_project && !x.deleted_at);
    if (!row) return send(res, 404, { code: "P0002", message: "project_not_found" });
    if (db.raceN > 0 && json.p_base !== null) { db.raceN -= 1; row.current_version += 1; db.versions.push({ project_id: row.id, version: row.current_version, code: row.code, note: "Edited on another device", created_at: now() }); }
    if (json.p_base !== null && json.p_base !== row.current_version) return send(res, 409, { code: "40001", message: "version_conflict" });
    row.current_version += 1; row.code = json.p_code; row.updated_at = now();
    db.versions.push({ project_id: row.id, version: row.current_version, code: json.p_code, note: json.p_note || "", created_at: now() });
    return send(res, 200, row);
  }
  if (p === "/rest/v1/rpc/vp_get_shared_project") {
    const row = db.projects.find((x) => x.share_slug === json.p_slug && x.is_public && !x.deleted_at);
    return send(res, 200, row ? [{ title: row.title, prompt: row.prompt, language: row.language, code: row.code, updated_at: row.updated_at }] : []);
  }

  const table = /^\/rest\/v1\/(\w+)$/.exec(p)?.[1];
  const sel = url.searchParams.get("select");
  if (table === "projects") {
    const fs = filters(url);
    if (req.method === "GET") { let rows = order(db.projects.filter((r) => match(r, fs)), url); const lim = Number(url.searchParams.get("limit")); if (lim) rows = rows.slice(0, lim); return send(res, 200, rows.map((r) => project(r, sel))); }
    if (req.method === "PATCH") { const rows = db.projects.filter((r) => match(r, fs)); if (json && json.deleted_at === null && rows.some((r) => r.deleted_at) && liveCount() >= FREE_LIMIT) return limitError(res); rows.forEach((r) => Object.assign(r, json, { updated_at: now() })); return send(res, 200, rows.map((r) => project(r, sel))); }
    if (req.method === "DELETE") { const gone = db.projects.filter((r) => match(r, fs)); db.projects = db.projects.filter((r) => !gone.includes(r)); db.versions = db.versions.filter((v) => !gone.some((g) => g.id === v.project_id)); return send(res, 204); }
  }
  if (table === "project_versions" && req.method === "GET") {
    const fs = filters(url);
    let rows = order(db.versions.filter((r) => match(r, fs)), url);
    const lim = Number(url.searchParams.get("limit")); if (lim) rows = rows.slice(0, lim);
    return send(res, 200, rows.map((r) => project(r, sel)));
  }
  if (table === "user_state") {
    if (req.method === "GET") return send(res, 200, db.user_state.map((r) => project(r, sel)));
    const rows = Array.isArray(json) ? json : [json];
    for (const r of rows) { const i = db.user_state.findIndex((x) => x.key === r.key); if (i >= 0) db.user_state[i] = { ...db.user_state[i], ...r }; else db.user_state.push(r); }
    return send(res, 201, []);
  }
  if (req.method === "GET") return send(res, 200, []);
  return send(res, 201, []);
});
server.listen(PORT, "127.0.0.1", () => console.log(`mock supabase on ${PORT}`));
