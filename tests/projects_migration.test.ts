// Runs the milestone-2 SQL on an in-process Postgres (PGlite) with a stub of Supabase's auth schema:
// RLS isolation, the share-link function, optimistic version saves, constraints, the project cap and the rollback.
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import path from "node:path";

const read = (p: string) => fs.readFileSync(path.join(__dirname, "../supabase", p), "utf8");
const M1 = read("migrations/20261228000100_full_mode_accounts.sql");
const UP = read("migrations/20261228000200_full_mode_projects.sql");
const DOWN = read("rollback/20261228000200_full_mode_projects.down.sql");

const STUB = `
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}'::jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
create role anon nologin; create role authenticated nologin;
grant usage on schema public, auth to anon, authenticated;
create table public.lessons (id uuid primary key default gen_random_uuid(), title text);
grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
`;
const HASH = "a".repeat(64);
const hash = (c: string) => c.repeat(64).slice(0, 64);

describe("full-mode projects migration", () => {
  let db: PGlite; let ann: string; let bob: string;
  const as = async (uid: string | null, sql: string, params: unknown[] = [], role = "authenticated") => {
    await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub','${uid ?? ""}',false)`);
    try { return await db.query<Record<string, any>>(sql, params); } finally { await db.exec("reset role"); } // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  const rejects = async (fn: () => Promise<unknown>) => { try { await fn(); return null; } catch (e) { return String((e as Error).message); } };
  const create = (uid: string, title: string, code = "<html>a</html>", h: string | null = null) =>
    as(uid, "select * from public.vp_create_project($1,$2,'html',$3,'Original idea',$4)", [title, "a prompt", code, h]);

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(STUB);
    await db.exec(M1);
    await db.exec(UP); await db.exec(UP); // idempotent
    await db.exec(`insert into auth.users (email) values ('ann@x.com'), ('bob@x.com')`);
    const rows = (await db.query<{ id: string; email: string }>("select id, email from auth.users")).rows;
    ann = rows.find((u) => u.email === "ann@x.com")!.id; bob = rows.find((u) => u.email === "bob@x.com")!.id;
  }, 60000);

  it("creates a project with version 1 and a private, unguessable share slug", async () => {
    const r = (await create(ann, "Todo app")).rows[0];
    expect(r.current_version).toBe(1);
    expect(r.is_public).toBe(false);
    expect(r.owner_id).toBe(ann);
    expect(r.share_slug).toMatch(/^[a-z0-9]{32}$/);
    const v = await as(ann, "select version, note from public.project_versions where project_id = $1", [r.id]);
    expect(v.rows).toEqual([{ version: 1, note: "Original idea" }]);
  });

  it("keeps projects and versions private to the owner", async () => {
    const mine = (await create(ann, "Ann private")).rows[0];
    expect((await as(bob, "select * from public.projects where id = $1", [mine.id])).rows).toHaveLength(0);
    expect((await as(bob, "select * from public.project_versions where project_id = $1", [mine.id])).rows).toHaveLength(0);
    expect((await as(bob, "update public.projects set title='hacked' where id=$1 returning 1", [mine.id])).rows).toHaveLength(0);
    expect((await as(bob, "delete from public.projects where id=$1 returning 1", [mine.id])).rows).toHaveLength(0);
    expect(await rejects(() => as(bob, "insert into public.project_versions (project_id, version, code) values ($1, 9, 'x')", [mine.id]))).toBeTruthy();
    expect(await rejects(() => as(bob, "insert into public.projects (owner_id, title, code) values ($1, 't', 'c')", [ann]))).toBeTruthy();
    expect(await rejects(() => as(bob, "select * from public.vp_save_version($1, 1, '<html>x</html>', 'n')", [mine.id]))).toContain("project_not_found");
    await as(bob, "update public.projects set owner_id=$1 where id=$2", [bob, mine.id]).catch(() => {}); // filtered by RLS or rejected
    const still = await db.query("select owner_id from public.projects where id=$1", [mine.id]);
    expect(still.rows[0]).toEqual({ owner_id: ann });
  });

  it("gives anonymous visitors no table access at all", async () => {
    // Supabase grants table privileges to anon by default; with RLS on and no anon policy every read comes back empty.
    expect((await as(null, "select * from public.projects", [], "anon")).rows).toHaveLength(0);
    expect((await as(null, "select * from public.project_versions", [], "anon")).rows).toHaveLength(0);
    expect(await rejects(() => as(null, "insert into public.projects (owner_id, title, code) values (gen_random_uuid(), 't', 'c')", [], "anon"))).toBeTruthy();
    expect(await rejects(() => as(null, "select * from public.vp_create_project('t','p','html','c','n')", [], "anon"))).toBeTruthy();
  });

  it("shares by slug only while sharing is on, and returns only the viewer's fields", async () => {
    const r = (await create(ann, "Shareable", "<html>share me</html>")).rows[0];
    const view = () => as(null, "select * from public.vp_get_shared_project($1)", [r.share_slug], "anon");
    expect((await view()).rows).toHaveLength(0);                                  // private by default
    await as(ann, "update public.projects set is_public = true where id = $1", [r.id]);
    const shown = (await view()).rows;
    expect(shown).toHaveLength(1);
    expect(Object.keys(shown[0]).sort()).toEqual(["code", "language", "prompt", "title", "updated_at"]);
    expect(shown[0].code).toBe("<html>share me</html>");
    expect((await as(null, "select * from public.vp_get_shared_project('does-not-exist-0000')", [], "anon")).rows).toHaveLength(0);
    await as(ann, "update public.projects set deleted_at = now() where id = $1", [r.id]);
    expect((await view()).rows).toHaveLength(0);                                  // deleting hides the link
    await as(ann, "update public.projects set deleted_at = null, is_public = false where id = $1", [r.id]);
    expect((await view()).rows).toHaveLength(0);                                  // switching sharing off hides it
  });

  it("saves new versions on top and detects a conflicting save from another device", async () => {
    const r = (await create(ann, "Versioned")).rows[0];
    const v2 = (await as(ann, "select * from public.vp_save_version($1, 1, '<html>two</html>', 'Make it blue')", [r.id])).rows[0];
    expect(v2).toMatchObject({ current_version: 2, code: "<html>two</html>" });
    // a second device still thinks the project is at version 1
    expect(await rejects(() => as(ann, "select * from public.vp_save_version($1, 1, '<html>stale</html>', 'x')", [r.id]))).toContain("version_conflict");
    expect((await as(ann, "select code from public.projects where id=$1", [r.id])).rows[0].code).toBe("<html>two</html>");
    const v3 = (await as(ann, "select * from public.vp_save_version($1, 2, '<html>three</html>', $2)", [r.id, "n".repeat(400)])).rows[0];
    expect(v3.current_version).toBe(3);
    const hist = (await as(ann, "select version, length(note) n from public.project_versions where project_id=$1 order by version", [r.id])).rows;
    expect(hist.map((h) => h.version)).toEqual([1, 2, 3]);
    expect(hist[2].n).toBe(300); // note clamped
    expect(await rejects(() => as(ann, "select * from public.vp_save_version(gen_random_uuid(), 1, 'x', 'n')"))).toContain("project_not_found");
  });

  it("prunes history to the newest 50 versions but never touches the current code", async () => {
    const r = (await create(ann, "Long history")).rows[0];
    let base = 1;
    for (let i = 0; i < 55; i++) { base = (await as(ann, "select * from public.vp_save_version($1, $2, $3, 'n')", [r.id, base, `<html>v${base + 1}</html>`])).rows[0].current_version; }
    expect(base).toBe(56);
    const hist = (await as(ann, "select min(version) lo, max(version) hi, count(*)::int c from public.project_versions where project_id=$1", [r.id])).rows[0];
    expect(hist).toEqual({ lo: 7, hi: 56, c: 50 });
  }, 60000);

  it("makes importing idempotent: the same content hash returns the first copy", async () => {
    const a = (await create(bob, "Imported", "<html>imp</html>", HASH)).rows[0];
    const b = (await create(bob, "Imported again", "<html>imp</html>", HASH)).rows[0];
    expect(b.id).toBe(a.id);
    expect(b.title).toBe("Imported");
    expect((await as(bob, "select count(*)::int c from public.projects where content_hash=$1", [HASH])).rows[0].c).toBe(1);
    // another learner may import the same app
    expect((await create(ann, "Ann copy", "<html>imp</html>", HASH)).rows[0].id).not.toBe(a.id);
    // a keeps its original creation date when imported
    const old = (await as(bob, "select * from public.vp_create_project('Old','p','html','<html>old</html>','n',$1,null,null,'2024-01-02T00:00:00Z')", [hash("b")])).rows[0];
    expect(new Date(old.created_at).getUTCFullYear()).toBe(2024);
    const future = (await as(bob, "select * from public.vp_create_project('Future','p','html','<html>f</html>','n',$1,null,null,'2999-01-01T00:00:00Z')", [hash("c")])).rows[0];
    expect(new Date(future.created_at).getUTCFullYear()).toBeLessThan(2100);
  });

  it("stores curriculum and progress and enforces the size and shape limits", async () => {
    const c = JSON.stringify({ title: "T", lessons: [] });
    const r = (await as(ann, "select * from public.vp_create_project('With lessons','p','html','<html>c</html>','n',null,$1::jsonb,'{\"l1\":{\"done\":true}}'::jsonb)", [c])).rows[0];
    expect(r.curriculum).toEqual({ title: "T", lessons: [] });
    expect(r.progress).toEqual({ l1: { done: true } });
    expect(await rejects(() => create(ann, "", "<html></html>"))).toBeTruthy();                    // empty title
    expect(await rejects(() => create(ann, "x".repeat(121)))).toBeTruthy();                        // title too long
    expect(await rejects(() => create(ann, "big", "x".repeat(300001)))).toBeTruthy();              // code too large
    expect(await rejects(() => as(ann, "update public.projects set language='cobol' where id=$1", [r.id]))).toBeTruthy();
    expect(await rejects(() => as(ann, "update public.projects set share_slug='short' where id=$1", [r.id]))).toBeTruthy();
    expect(await rejects(() => as(ann, "update public.projects set content_hash='nothex' where id=$1", [r.id]))).toBeTruthy();
    expect(await rejects(() => as(ann, "update public.projects set curriculum=$2::jsonb where id=$1", [r.id, JSON.stringify({ a: "x".repeat(200100) })]))).toBeTruthy();
  });

  it("touches updated_at on update and caps projects per learner (soft-deleted ones do not count)", async () => {
    const r = (await create(bob, "Touch me")).rows[0];
    await new Promise((res) => setTimeout(res, 15));
    const after = (await as(bob, "update public.projects set title='Renamed' where id=$1 returning updated_at, created_at", [r.id])).rows[0];
    expect(new Date(after.updated_at).getTime()).toBeGreaterThan(new Date(r.updated_at).getTime());

    const carol = (await db.query<{ id: string }>("insert into auth.users (email) values ('carol@x.com') returning id")).rows[0].id;
    await db.exec(`insert into public.projects (owner_id, title, code) select '${carol}', 'p' || g, '<html></html>' from generate_series(1, 100) g`);
    expect(await rejects(() => create(carol, "one too many"))).toContain("project_limit");
    await as(carol, "update public.projects set deleted_at = now() where title = 'p1'");
    expect((await create(carol, "fits now")).rows).toHaveLength(1);
    // re-importing something already imported still works at the cap
    await as(carol, "update public.projects set deleted_at = null where title = 'p1'");
    await as(carol, "update public.projects set content_hash = $1 where title = 'p2'", [hash("d")]);
    expect((await as(carol, "select * from public.vp_create_project('Dup','p','html','x','n',$1)", [hash("d")])).rows[0].title).toBe("p2");
  });

  it("cascades when the account is deleted, and the rollback removes everything it added", async () => {
    const dave = (await db.query<{ id: string }>("insert into auth.users (email) values ('dave@x.com') returning id")).rows[0].id;
    const r = (await create(dave, "Doomed")).rows[0];
    await db.exec(`delete from auth.users where id = '${dave}'`);
    expect((await db.query("select 1 from public.projects where id=$1", [r.id])).rows).toHaveLength(0);
    expect((await db.query("select 1 from public.project_versions where project_id=$1", [r.id])).rows).toHaveLength(0);

    await db.exec(DOWN);
    const left = await db.query<{ n: string }>("select table_name n from information_schema.tables where table_schema='public' and table_name in ('projects','project_versions')");
    expect(left.rows).toHaveLength(0);
    const fns = await db.query<{ n: string }>("select proname n from pg_proc where proname like 'vp\\_%' and proname in ('vp_create_project','vp_save_version','vp_get_shared_project','vp_projects_cap','vp_project_limit')");
    expect(fns.rows).toHaveLength(0);
    // milestone 1 is still intact, and the migration can be applied again after a rollback
    expect((await db.query("select 1 from public.user_state limit 1")).rows).toBeDefined();
    await db.exec(UP);
  });
});
