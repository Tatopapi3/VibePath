// Browser test for Juan's Philosophy (/philosophy) and the Sandbox (/sandbox): the story and its links, the app-parts diagram, every
// sandbox tab really running code (web preview, Python, SQL via Pyodide), break-it and undo, plain-English error help, the
// line-by-line replay, saving and reopening scratchpads, share links, drafts, the tutor section, phone width, and axe on every screen.
// Needs playwright-core (channel "chrome") and axe-core in PW_DIR, network access for Pyodide. Run the app in DEMO mode:
//   APP=http://localhost:3321 node scripts/e2e/philosophy-sandbox-e2e.mjs
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire((process.env.PW_DIR || "/tmp/vp_pw3") + "/");
const { chromium } = require("playwright-core");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const APP = process.env.APP || "http://localhost:3321";
const OUT = process.env.OUT || new URL("../../docs/screenshots", import.meta.url).pathname;
let failed = 0;
const check = (name, ok, extra = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`); if (!ok) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: "chrome" });
const pageErrors = [];
// the learner's own (deliberately broken) code in the preview frame throws on purpose in these tests
const EXPECTED = /favicon|Failed to load resource|Script error|vp-sandbox|oops is not defined|textContent|Invalid or unexpected token|Unexpected/;
async function newPage(vw, vh, scheme = "dark", extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, colorScheme: scheme, permissions: ["clipboard-read", "clipboard-write"], ...extra });
  await ctx.addInitScript(() => { if (window !== window.top) return; localStorage.setItem("vp-guides-off", "1"); if (!localStorage.getItem("vp-theme")) localStorage.setItem("vp-theme", window.__theme || "dark"); });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => { if (!EXPECTED.test(String(e))) pageErrors.push(String(e)); });
  p.on("console", (m) => { if (m.type() === "error" && !EXPECTED.test(m.text())) pageErrors.push(m.text()); });
  return p;
}
async function axe(p, name) {
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"], exclude: [["nextjs-portal"], ["[data-nextjs-dialog-overlay]"], ["#vibepath-tutor"], ["[data-tutor-widget]"], ["iframe"]] });
    return res.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(" ")}`);
  });
  check(`axe: ${name}`, r.length === 0, r.slice(0, 3).join(" | "));
}
const shot = async (p, f, loc) => { if (loc) return loc.screenshot({ path: `${OUT}/${f}` }); await p.evaluate(() => window.scrollTo(0, 0)); await sleep(250); return p.screenshot({ path: `${OUT}/${f}` }); };
const frame = (p) => p.frameLocator('[data-testid="preview"]');

// ---------- the story page ----------
{
  const p = await newPage(1280, 900);
  await p.goto(`${APP}/philosophy`); await sleep(1500);
  check("philosophy: one h1 with the headline", (await p.locator("h1").count()) === 1 && /technical background/.test(await p.locator("h1").innerText()));
  check("philosophy: the four steps, in order", (await p.locator('[data-testid^="path-step-"]').count()) === 4);
  const titles = await p.locator('[data-testid^="path-step-"] h3').allInnerTexts();
  check("philosophy: step titles", /Vibe code/.test(titles[0]) && /HTML, CSS and JavaScript/.test(titles[1]) && /Python and SQL/.test(titles[2]) && /own projects/.test(titles[3]), titles.join(" | "));
  const body = await p.locator("body").innerText();
  check("philosophy: names no third-party tools", !/replit|lovable|chatgpt|codecademy/i.test(body));
  check("philosophy: AI Product Engineer byline", /AI Product Engineer/.test(body) && /Pursuit Fellow/.test(body) && !/AI Developer/.test(body));
  check("philosophy: empty personal notes are not shown", (await p.locator('[data-testid^="note-"]').count()) === 0);
  check("philosophy: top bar has Juan's Philosophy, marked current", (await p.locator('nav[aria-label="Main"] a[aria-current="page"]', { hasText: "Juan's Philosophy" }).count()) >= 1);
  await p.locator('[data-testid="part-data"]').click();
  check("philosophy: choosing a part highlights it", (await p.locator('[data-testid="part-data"]').getAttribute("aria-pressed")) === "true" && (await p.locator('[data-testid="part-front"]').getAttribute("aria-pressed")) === "false");
  const links = await p.locator('[data-testid^="path-step-"] a').evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  const bad = [];
  for (const h of [...new Set(links)]) { const r = await p.request.get(APP + h); if (r.status() !== 200) bad.push(`${h} ${r.status()}`); }
  check("philosophy: every step link loads", bad.length === 0, bad.join(", "));
  await shot(p, "philosophy-desktop.png");
  await axe(p, "philosophy (desktop, dark)");
  await p.locator('[data-testid="ph-start"]').click(); await p.waitForURL("**/projects"); check("philosophy: Start here leads to the Builder", /\/projects$/.test(p.url()));
  await p.goBack(); await p.waitForURL("**/philosophy"); 
  await p.getByRole("link", { name: /Or just open the Sandbox/ }).click(); await p.waitForURL("**/sandbox");
  check("philosophy: the Sandbox link works", /\/sandbox$/.test(p.url()));
  await p.context().close();

  const light = await newPage(1280, 900, "light", {});
  await light.addInitScript(() => { window.__theme = "light"; });
  await light.goto(`${APP}/philosophy`); await sleep(1200);
  await light.evaluate(() => { localStorage.setItem("vp-theme", "light"); document.documentElement.classList.remove("dark"); });
  await sleep(300);
  await shot(light, "philosophy-light.png");
  await axe(light, "philosophy (desktop, light)");
  await light.context().close();

  const m = await newPage(390, 844);
  await m.goto(`${APP}/philosophy`); await sleep(1500);
  const ov = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("philosophy: no sideways scroll on a phone", ov <= 1, `overflow ${ov}px`);
  await shot(m, "philosophy-mobile.png");
  await axe(m, "philosophy (phone)");
  await m.context().close();
}

// ---------- the tutor follows the section ----------
{
  const p = await newPage(1280, 900);
  await p.goto(`${APP}/philosophy`); await sleep(1200);
  await p.getByRole("button", { name: "Open the tutor" }).click().catch(() => {}); await sleep(900);
  const t1 = await p.locator('[data-testid="tutor-section"]').innerText().catch(() => "");
  check("tutor: philosophy header", /Juan's Philosophy/.test(t1), t1);
  await p.goto(`${APP}/sandbox`); await sleep(1200);
  if (!(await p.locator('[data-testid="tutor-section"]').count())) await p.getByRole("button", { name: "Open the tutor" }).click().catch(() => {});
  await sleep(900);
  const t2 = await p.locator('[data-testid="tutor-section"]').innerText().catch(() => "");
  check("tutor: sandbox header", /Sandbox/.test(t2) && !/Philosophy/.test(t2), t2);
  await p.context().close();
}

// ---------- the sandbox ----------
{
  const p = await newPage(1280, 1000);
  await p.goto(`${APP}/sandbox`); await sleep(1800);
  check("sandbox: one h1", (await p.locator("h1").count()) === 1);
  check("sandbox: three tabs", (await p.locator('[role="tab"][data-testid^="tab-"]').count()) === 3);

  // web: live preview
  await sleep(700);
  check("web: the starter page shows in the preview", /Hi, I'm\s*Ada/.test(await frame(p).locator("h1").innerText()));
  await frame(p).locator("#hi").click();
  check("web: clicking the button runs the JavaScript", /Nice to meet you, Ada/.test(await frame(p).locator("#msg").innerText()));
  await p.locator('[data-testid="file-html"]').click();
  await p.locator('textarea[aria-label="index.html code"]').fill('<h1 id="t">Edited live</h1>');
  await sleep(900);
  check("web: editing the HTML updates the preview by itself", /Edited live/.test(await frame(p).locator("#t").innerText()));
  await p.locator('[data-testid="starter-web-hello"]').click();
  check("web: replacing edited code asks first", (await p.locator('[data-testid="starter-confirm"]').count()) === 1);
  await p.locator('[data-testid="starter-replace"]').click(); await sleep(900);
  check("web: the starter comes back", /Hi, I'm/.test(await frame(p).locator("h1").innerText()));

  // web: console + error help
  await p.locator('[data-testid="file-js"]').click();
  await p.locator('textarea[aria-label="script.js code"]').fill('console.log("hello from the sandbox");\nconsole.log(2 + 3);\nlet x = oops;\n');
  await sleep(1200);
  const con = await p.locator('[data-testid="console"]').innerText();
  check("web: console.log lines appear", /hello from the sandbox/.test(con) && /\b5\b/.test(con), con.replace(/\n/g, " | "));
  check("web: the error is shown with the learner's line number", /oops is not defined/.test(con) && /line 3 of script\.js/.test(con), con.replace(/\n/g, " | "));
  check("web: the error is explained in plain words", /doesn't exist/.test(await p.locator('[data-testid="error-help"]').innerText()));
  await p.locator('[data-testid="starter-web-hello"]').click(); await p.locator('[data-testid="starter-replace"]').click(); await sleep(900);

  // web: break it + undo
  await p.locator('[data-testid="break-typo-id"]').click(); await sleep(900);
  await frame(p).locator("#hi").click(); await sleep(500);
  check("web: a broken id gives a runtime error on click", /Cannot set properties of null|null/.test(await p.locator('[data-testid="console"]').innerText()));
  check("web: says what you should see", /mesage/.test(await p.locator('[data-testid="break-expect"]').innerText()));
  await p.locator('[data-testid="break-undo"]').click(); await sleep(900);
  await frame(p).locator("#hi").click();
  check("web: undo puts the page back", /Nice to meet you/.test(await frame(p).locator("#msg").innerText()));
  await p.locator('[data-testid="break-open-quote"]').click(); await sleep(1100);
  check("web: a syntax break reports a SyntaxError", /SyntaxError|Invalid or unexpected token|Unexpected/.test(await p.locator('[data-testid="console"]').innerText()));
  await p.locator('[data-testid="break-undo"]').click(); await sleep(600);
  await shot(p, "sandbox-web-desktop.png");

  // web: replay
  await p.locator('[data-testid="sb-replay"]').click(); await sleep(500);
  check("replay: the bar appears and code is built up line by line", (await p.locator('[data-testid="replay-bar"]').count()) === 1);
  const frameNo = async () => Number((await p.locator('[data-testid="replay-bar"] .tabular-nums').innerText()).split("/")[0]);
  const n1 = await frameNo();
  await sleep(1500);
  const n2 = await frameNo();
  check("replay: it keeps adding lines over time", n2 > n1, `${n1} -> ${n2}`);
  await p.locator('[data-testid="replay-skip"]').click(); await sleep(900);
  check("replay: skipping to the end shows the finished page", /Hi, I'm/.test(await frame(p).locator("h1").innerText()));
  await p.locator('[data-testid="replay-done"]').click(); await sleep(400);
  check("replay: Done brings the editor back with the code intact", (await p.locator('textarea[aria-label$="code"]').inputValue()).length > 20);

  // save / reopen / delete
  await p.locator('[data-testid="sb-pad-name"]').fill("My hello page"); await p.locator('[data-testid="sb-save"]').click();
  check("pads: saving adds it to the list", /My hello page/.test(await p.locator('[data-testid="sb-pads"]').innerText()));
  await p.locator('[data-testid="file-html"]').click();
  await p.locator('textarea[aria-label="index.html code"]').fill("<p>something else</p>"); await sleep(600);
  await p.getByRole("button", { name: "Open My hello page" }).click(); await sleep(1000);
  check("pads: opening one restores its code", /Hi, I'm/.test(await frame(p).locator("h1").innerText()));
  // drafts survive a reload
  await p.locator('[data-testid="file-html"]').click();
  await p.locator('textarea[aria-label="index.html code"]').fill("<h1 id=\"keep\">kept after reload</h1>"); await sleep(1200);
  await p.reload(); await sleep(1800);
  check("drafts: work is kept after a reload", /kept after reload/.test(await frame(p).locator("#keep").innerText()));
  // share link
  await p.locator('[data-testid="sb-share"]').click(); await sleep(600);
  const link = await p.evaluate(() => navigator.clipboard.readText());
  check("share: a link with the code in its hash is copied", /\/sandbox#s=[A-Za-z0-9_-]+$/.test(link), link.slice(0, 60));
  const q = await newPage(1280, 900);
  await q.goto(link); await sleep(2200);
  check("share: opening the link shows the shared page", /kept after reload/.test(await frame(q).locator("#keep").innerText()));
  await q.context().close();
  await p.getByRole("button", { name: "Delete My hello page" }).click();
  check("pads: deleting removes it", (await p.locator('[data-testid="sb-pads"]').count()) === 0);
  await axe(p, "sandbox web (desktop)");

  // Python
  await p.locator('[data-testid="tab-python"]').click(); await sleep(500);
  await p.locator('[data-testid="sb-run"]').click();
  await p.waitForSelector('[data-testid="py-out"]', { timeout: 90000 });
  const py = await p.locator('[data-testid="py-out"]').innerText();
  check("python: the starter runs and prints", /Hello, Ada!/.test(py) && /Next year Ada will be 32/.test(py), py.replace(/\n/g, " | "));
  await p.locator('[data-testid="break-name-typo"]').click();
  await p.waitForSelector('[data-testid="py-error"]', { timeout: 60000 });
  const perr = await p.locator('[data-testid="py-error"]').innerText();
  check("python: a misspelled name gives a NameError with a line number", /NameError/.test(perr) && /line 3/.test(perr), perr.replace(/\n/g, " | "));
  check("python: the error is explained", /name that doesn't exist/.test(await p.locator('[data-testid="error-help"]').innerText()));
  await p.locator('[data-testid="break-undo"]').click();
  await p.waitForSelector('[data-testid="py-out"]', { timeout: 60000 });
  check("python: undo runs the working version again", (await p.locator('[data-testid="py-error"]').count()) === 0);
  await p.locator('[data-testid="break-broken-quote"]').click(); await p.waitForSelector('[data-testid="py-error"]', { timeout: 60000 });
  check("python: a syntax break reports a SyntaxError", /SyntaxError/.test(await p.locator('[data-testid="py-error"]').innerText()));
  await p.locator('[data-testid="break-undo"]').click(); await sleep(1500);
  await p.locator('[data-testid="sb-replay"]').click(); await p.locator('[data-testid="replay-skip"]').click();
  await p.waitForSelector('[data-testid="py-out"]', { timeout: 60000 });
  check("python: the replay finishes by running the code", /Hello, Ada!/.test(await p.locator('[data-testid="py-out"]').innerText()));
  await p.locator('[data-testid="replay-done"]').click();
  await shot(p, "sandbox-python-desktop.png");
  await axe(p, "sandbox python (desktop)");

  // SQL
  await p.locator('[data-testid="tab-sql"]').click(); await sleep(500);
  await p.locator('[data-testid="sb-run"]').click();
  await p.waitForSelector('[data-testid="sql-table"]', { timeout: 120000 });
  const tbl = await p.locator('[data-testid="sql-table"]').last().innerText();
  check("sql: the starter runs and answers the question", /Nova/.test(tbl) && /Mochi/.test(tbl) && !/Biscuit/.test(tbl), tbl.replace(/\n/g, " | "));
  await p.locator('[data-testid="break-table-typo"]').click();
  await p.waitForSelector('[data-testid="sql-error"]', { timeout: 60000 });
  check("sql: a misspelled table gives a clear error", /no such table: pet/.test(await p.locator('[data-testid="sql-error"]').innerText()));
  check("sql: and it is explained", /table that doesn't exist/.test(await p.locator('[data-testid="error-help"]').innerText()));
  await p.locator('[data-testid="break-undo"]').click(); await p.waitForSelector('[data-testid="sql-table"]', { timeout: 60000 });
  await p.locator('[data-testid="starter-sql-scores"]').click();
  if (await p.locator('[data-testid="starter-replace"]').count()) await p.locator('[data-testid="starter-replace"]').click();
  await p.locator('[data-testid="sb-run"]').click(); await sleep(2500);
  const t2 = await p.locator('[data-testid="sql-table"]').last().innerText();
  check("sql: a join with GROUP BY averages per student", /Ana/.test(t2) && /88\.5/.test(t2), t2.replace(/\n/g, " | "));
  await p.locator('[data-testid="break-no-group"]').click(); await sleep(2500);
  const t3 = await p.locator('[data-testid="sql-table"]').last().innerText();
  check("sql: a silent break gives no error but one wrong row", (await p.locator('[data-testid="sql-error"]').count()) === 0 && /1 row\b/.test(t3), t3.replace(/\n/g, " | "));
  await shot(p, "sandbox-sql-desktop.png");
  await axe(p, "sandbox sql (desktop)");
  check("cheat sheet buttons and learn links are there", (await p.getByRole("button", { name: /SQL cheat sheet/ }).count()) >= 1 && (await p.locator('a[href="/learn?lang=sql"]').count()) === 1);
  await p.context().close();
}

// ---------- phone ----------
{
  const p = await newPage(390, 844);
  await p.goto(`${APP}/sandbox`); await sleep(1800);
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("sandbox: no sideways scroll on a phone", ov <= 1, `overflow ${ov}px`);
  await shot(p, "sandbox-mobile.png");
  await axe(p, "sandbox (phone)");
  await p.context().close();
}

// ---------- entry points and Back ----------
{
  const p = await newPage(1280, 900);
  await p.goto(`${APP}/practice`); await sleep(2500);
  check("practice: has a way into the Sandbox (the card, or a link when the lessons can't load)", (await p.locator('[data-guide="practice-sandbox"]').count()) === 1);
  await p.goto(`${APP}/`); await sleep(1200);
  check("home: has the Juan's Philosophy section", (await p.locator('section[aria-label="Juan\'s Philosophy"]').count()) === 1);
  await p.goto(`${APP}/philosophy`); await sleep(800);
  await p.getByRole("link", { name: "Open the Sandbox", exact: true }).first().click(); await p.waitForURL("**/sandbox");
  await p.locator('[data-testid="back-button"]').click(); await p.waitForURL("**/philosophy");
  check("sandbox: Back returns to where you came from", /\/philosophy$/.test(p.url()));
  await p.goto(`${APP}/sandbox`); await sleep(800);
  check("sandbox: Back has a fallback parent when opened directly", (await p.locator('[data-testid="back-button"]').getAttribute("data-fallback")) === "/philosophy");
  await p.context().close();
}

check("no page errors in the whole run", pageErrors.length === 0, pageErrors.slice(0, 3).join(" | "));
await browser.close();
console.log(failed ? `\n${failed} FAILED` : "\nALL PASSED");
process.exit(failed ? 1 : 0);
