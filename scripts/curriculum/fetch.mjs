// Pull the live curriculum (public, anon-readable) into .cache/current.json
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const env = Object.fromEntries(readFileSync(new URL("../../.env.local", import.meta.url), "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = env.NEXT_PUBLIC_SUPABASE_URL, key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const get = async (path) => { const r = await fetch(`${base}/rest/v1/${path}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } }); if (!r.ok) throw new Error(path + " " + r.status); return r.json(); };
const languages = await get("languages?select=*&order=display_order");
const units = await get("units?select=*&order=display_order");
const lessons = await get("lessons?select=*&order=display_order&limit=2000");
mkdirSync(new URL("./.cache", import.meta.url), { recursive: true });
writeFileSync(new URL("./.cache/current.json", import.meta.url), JSON.stringify({ languages, units, lessons }, null, 1));
console.log(`languages ${languages.length}, units ${units.length}, lessons ${lessons.length}`);
