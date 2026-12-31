// The free plan's 3-project limit, on an in-process Postgres (PGlite) with a stub of Supabase's auth schema.
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import path from "node:path";
import { FREE_PROJECT_LIMIT } from "@/lib/projects/limits";

const read = (p: string) => fs.readFileSync(path.join(__dirname, "../supabase", p), "utf8");
const M1 = read("migrations/20261228000100_full_mode_accounts.sql");
const M2 = read("migrations/20261228000200_full_mode_projects.sql");
const M3 = read("migrations/20261231000300_free_plan_project_limit.sql");
const DOWN3 = read("rollback/20261231000300_free_plan_project_limit.down.sql");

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
const hash = (c: string) => c.repeat(64).slice(0, 64);

describe("free plan project limit (migration 20261231000300)", () => {
  let db: PGlite; let ann: string; let bob: string;
  const as = async (uid: string, sql: string, params: unknown[] = []) => {
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${uid}',false)`);
    try { return await db.query<Record<string, any>>(sql, params); } finally { await db.exec("reset role"); } // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  const rejects = async (fn: () => Promise<unknown>) => { try { await fn(); return null; } catch (e) { return String((e as Error).message); } };
  const create = (uid: string, title: string, h: string | null = null) => as(uid, "select * from public.vp_create_project($1,'a prompt','html','<html>a</html>','Original idea',$2)", [title, h]);
  const live = async (uid: string) => Number((await db.query<{ n: string }>(`select count(*) n from public.projects where owner_id='${uid}' and deleted_at is null`)).rows[0].n);

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(STUB); await db.exec(M1); await db.exec(M2);
    await db.exec(M3); await db.exec(M3);   // idempotent
    await db.exec(`insert into auth.users (email) values ('ann@x.com'), ('bob@x.com')`);
    const rows = (await db.query<{ id: string; email: string }>("select id, email from auth.users")).rows;
    ann = rows.find((u) => u.email === "ann@x.com")!.id; bob = rows.find((u) => u.email === "bob@x.com")!.id;
  }, 60000);

  it("keeps the SQL number and the app's constant in sync, and the free plan is at least 2", async () => {
    expect(FREE_PROJECT_LIMIT).toBeGreaterThanOrEqual(2);
    const n = (await db.query<{ n: number }>("select public.vp_project_limit(gen_random_uuid()) n")).rows[0].n;
    expect(n).toBe(FREE_PROJECT_LIMIT);
    expect(M3).toMatch(new RegExp(`select ${FREE_PROJECT_LIMIT} \\$\\$`));
  });

  it("allows the free number of projects and rejects the next one with project_limit", async () => {
    for (let i = 1; i <= FREE_PROJECT_LIMIT; i++) await create(ann, `App ${i}`);
    expect(await live(ann)).toBe(FREE_PROJECT_LIMIT);
    expect(await rejects(() => create(ann, "one too many"))).toContain("project_limit");
    expect(await live(ann)).toBe(FREE_PROJECT_LIMIT);   // nothing half-created
    // another learner is unaffected
    expect((await create(bob, "Bob's first")).rows).toHaveLength(1);
  });

  it("does not count soft-deleted projects, so deleting one makes room", async () => {
    await as(ann, "update public.projects set deleted_at = now() where title = 'App 1'");
    expect(await live(ann)).toBe(FREE_PROJECT_LIMIT - 1);
    expect((await create(ann, "Fits now")).rows).toHaveLength(1);
    expect(await rejects(() => create(ann, "full again"))).toContain("project_limit");
  });

  it("refuses an Undo that would go over the limit, and allows it once there is room", async () => {
    // ann: App 2, App 3, Fits now live; App 1 is deleted
    expect(await rejects(() => as(ann, "update public.projects set deleted_at = null where title = 'App 1'"))).toContain("project_limit");
    await as(ann, "update public.projects set deleted_at = now() where title = 'App 2'");
    expect((await as(ann, "update public.projects set deleted_at = null where title = 'App 1' returning id")).rows).toHaveLength(1);
    expect(await live(ann)).toBe(FREE_PROJECT_LIMIT);
    // ordinary edits to a project at the cap are never blocked
    expect((await as(ann, "update public.projects set title = 'Renamed' where title = 'App 1' returning id")).rows).toHaveLength(1);
  });

  it("still returns an already-imported project when the learner is at the cap", async () => {
    await as(bob, "update public.projects set content_hash = $1 where title = 'Bob''s first'", [hash("e")]);
    for (let i = 2; i <= FREE_PROJECT_LIMIT; i++) await create(bob, `Bob ${i}`);
    expect(await rejects(() => create(bob, "blocked"))).toContain("project_limit");
    expect((await as(bob, "select * from public.vp_create_project('Dup','p','html','x','n',$1)", [hash("e")])).rows[0].title).toBe("Bob's first");
    expect(await live(bob)).toBe(FREE_PROJECT_LIMIT);
  });

  it("saving new versions of an existing project works at the cap", async () => {
    const p = (await as(bob, "select id, current_version from public.projects where title = 'Bob 2'")).rows[0];
    const saved = (await as(bob, "select * from public.vp_save_version($1,$2,'<html>b</html>','tweak')", [p.id, p.current_version])).rows[0];
    expect(saved.current_version).toBe(p.current_version + 1);
  });

  it("the rollback puts the sanity cap of 100 back without deleting anyone's projects", async () => {
    const before = Number((await db.query<{ n: string }>("select count(*) n from public.projects")).rows[0].n);
    await db.exec(DOWN3);
    expect((await db.query<{ n: number }>("select public.vp_project_limit(gen_random_uuid()) n")).rows[0].n).toBe(100);
    expect(Number((await db.query<{ n: string }>("select count(*) n from public.projects")).rows[0].n)).toBe(before);
    expect((await create(ann, "room again")).rows).toHaveLength(1);
    await db.exec(M3);   // and it applies again after a rollback
    expect((await db.query<{ n: number }>("select public.vp_project_limit(gen_random_uuid()) n")).rows[0].n).toBe(FREE_PROJECT_LIMIT);
  });
});
