// Runs the full-build SQL against an in-process Postgres (PGlite) with a stub of Supabase's auth schema,
// so RLS, constraints, the sign-up trigger and the rollback are checked on every test run without touching a real database.
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import path from "node:path";

const read = (p: string) => fs.readFileSync(path.join(__dirname, "../supabase", p), "utf8");
const UP = read("migrations/20261228000100_full_mode_accounts.sql");
const DOWN = read("rollback/20261228000100_full_mode_accounts.down.sql");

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

async function fresh() { const db = new PGlite(); await db.exec(STUB); return db; }

describe("full-mode accounts migration", () => {
  let db: PGlite; let ann: string; let bob: string; let lesson: string;
  const as = async (uid: string, sql: string, params: unknown[] = []) => {
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${uid}',false)`);
    try { return await db.query(sql, params); } finally { await db.exec("reset role"); }
  };
  const rejects = async (fn: () => Promise<unknown>) => { try { await fn(); return false; } catch { return true; } };

  beforeAll(async () => {
    db = await fresh();
    await db.exec("insert into auth.users (email) values ('old@x.com')");
    await db.exec(UP); await db.exec(UP); // idempotent
    await db.exec(`insert into auth.users (email, raw_user_meta_data) values ('ann@x.com', '{"full_name":"Ann"}'), ('bob@x.com', '{}')`);
    const rows = (await db.query<{ id: string; email: string }>("select id, email from auth.users")).rows;
    ann = rows.find((u) => u.email === "ann@x.com")!.id; bob = rows.find((u) => u.email === "bob@x.com")!.id;
    lesson = (await db.query<{ id: string }>("insert into public.lessons (title) values ('l') returning id")).rows[0].id;
  }, 60000);

  it("backfills profiles and creates them at sign-up", async () => {
    expect((await db.query<{ c: number }>("select count(*)::int c from public.profiles")).rows[0].c).toBe(3);
    expect((await db.query<{ d: string }>("select display_name d from public.profiles where id=$1", [ann])).rows[0].d).toBe("Ann");
    expect((await db.query<{ d: string }>("select display_name d from public.profiles where id=$1", [bob])).rows[0].d).toBe("bob");
  });

  it("keeps user_state private to its owner", async () => {
    await as(ann, "insert into public.user_state (user_id,key,value) values ($1,'play','{\"xp\":5}')", [ann]);
    expect((await as(bob, "select * from public.user_state")).rows).toHaveLength(0);
    expect(await rejects(() => as(bob, "insert into public.user_state (user_id,key,value) values ($1,'play','{}')", [ann]))).toBe(true);
    expect((await as(bob, "update public.user_state set value='{}' where user_id=$1 returning 1", [ann])).rows).toHaveLength(0);
    expect((await as(bob, "delete from public.user_state where user_id=$1 returning 1", [ann])).rows).toHaveLength(0);
  });

  it("validates keys and caps document size", async () => {
    expect(await rejects(() => as(ann, "insert into public.user_state (user_id,key,value) values ($1,'BAD KEY!','{}')", [ann]))).toBe(true);
    expect(await rejects(() => as(ann, "insert into public.user_state (user_id,key,value) values ($1,'big',$2::jsonb)", [ann, JSON.stringify({ a: "x".repeat(400100) })]))).toBe(true);
  });

  it("keeps lesson_progress private", async () => {
    await as(ann, "insert into public.lesson_progress (user_id,lesson_id,score) values ($1,$2,80)", [ann, lesson]);
    expect((await as(bob, "select * from public.lesson_progress")).rows).toHaveLength(0);
    expect(await rejects(() => as(bob, "insert into public.lesson_progress (user_id,lesson_id) values ($1,$2)", [ann, lesson]))).toBe(true);
  });

  it("makes xp_events append-only, deduplicated and bounded", async () => {
    await as(ann, "insert into public.xp_events (user_id,amount,source,ref) values ($1,10,'quest','python:1')", [ann]);
    expect(await rejects(() => as(ann, "insert into public.xp_events (user_id,amount,source,ref) values ($1,10,'quest','python:1')", [ann]))).toBe(true);
    expect(await rejects(() => as(ann, "insert into public.xp_events (user_id,amount,source,ref) values ($1,5000,'quest','x')", [ann]))).toBe(true);
    expect((await as(ann, "delete from public.xp_events returning 1")).rows).toHaveLength(0);
    expect((await as(ann, "update public.xp_events set amount=1000 returning 1")).rows).toHaveLength(0);
  });

  it("cascades when the auth user is deleted, and rolls back and re-applies cleanly", async () => {
    await db.exec(`delete from auth.users where id='${ann}'`);
    expect((await db.query<{ c: number }>("select count(*)::int c from public.user_state where user_id=$1", [ann])).rows[0].c).toBe(0);
    await db.exec(DOWN); await db.exec(DOWN);
    expect((await db.query<{ c: number }>("select count(*)::int c from information_schema.tables where table_schema='public' and table_name in ('profiles','user_state','lesson_progress','xp_events')")).rows[0].c).toBe(0);
    await db.exec(UP);
  });

  it.each(["m2_projects", "m3_leagues", "m4_classrooms", "m5_billing"])("planned draft %s is valid SQL on top of the migration", async (f) => {
    const d = await fresh(); await d.exec(UP);
    await d.exec(read(`planned/${f}.sql`));
  }, 60000);
});
