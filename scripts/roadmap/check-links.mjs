// Checks every roadmap resource URL. Run: node scripts/roadmap/check-links.mjs  (needs network; not part of CI)
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../../lib/roadmap/ai-engineer.ts", import.meta.url), "utf8");
const urls = [...new Set([...src.matchAll(/url:\s*"(https:[^"]+)"/g)].map((m) => m[1]))];
const UA = { "User-Agent": "Mozilla/5.0 (compatible; VibePathLinkCheck/1.0)" };
async function check(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const r = await fetch(url, { method, redirect: "follow", headers: UA, signal: AbortSignal.timeout(15000) });
      if (r.ok) return { url, status: r.status, final: r.url };
      if (method === "GET") return { url, status: r.status, final: r.url };
    } catch (e) {
      if (method === "GET") return { url, status: "ERR " + (e.cause?.code ?? e.message) };
    }
  }
}
const results = [];
for (let i = 0; i < urls.length; i += 8) results.push(...(await Promise.all(urls.slice(i, i + 8).map(check))));
const bad = results.filter((r) => r.status !== 200);
console.log(`${urls.length} unique URLs, ${bad.length} not 200`);
for (const r of bad) console.log(r.status, r.url, r.final && r.final !== r.url ? "-> " + r.final : "");
