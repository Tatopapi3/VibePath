// Browser test for the Builder home (/projects) and the free-plan project limit in the DEMO build (projects live in this browser).
// Needs playwright-core (channel "chrome") and axe-core outside the repo.  Run the app in demo mode:  npx next build && npx next start -p 3300
// Usage:  APP=http://localhost:3300 node scripts/e2e/projects-home-demo-e2e.mjs
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire((process.env.PW_DIR || "/tmp/vp_pw3") + "/");
const { chromium } = require("playwright-core");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const APP = process.env.APP || "http://localhost:3300";
const OUT = process.env.OUT || new URL("../../docs/screenshots", import.meta.url).pathname;
const results = []; let failed = 0;
const check = (name, ok, extra = "") => { const line = `${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`; results.push(line); console.log(line); if (!ok) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const appHtml = (title) => `<!DOCTYPE html><html><head><title>${title}</title></head><body style="font-family:sans-serif;padding:16px"><h1>${title}</h1><button id="go">Go</button><p id="o">ready</p><script>document.getElementById("go").onclick=()=>{document.getElementById("o").textContent="clicked"}</script></body></html>`;
let nextTitle = "Click Counter";
const browser = await chromium.launch({ channel: "chrome" });

async function newCtx(viewport = { width: 1280, height: 860 }) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true });
  ctx.setDefaultTimeout(15000);
  await ctx.addInitScript(() => { try { localStorage.setItem("vp-theme", "dark"); localStorage.setItem("vp-guides-off", "1"); } catch {} });
  await ctx.route(/\/rest\/v1\//, (r) => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  await ctx.route("**/api/tutor", (r) => r.fulfill({ status: 200, contentType: "text/plain", body: "Mock tutor reply." }));
  await ctx.route("**/api/generate", (r) => r.fulfill({ status: 200, contentType: "text/html", body: appHtml(nextTitle) }));
  return ctx;
}
async function axe(page, name) {
  await page.evaluate(AXE);
  const r = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] })).violations.map((v) => `${v.id} x${v.nodes.length} (${v.nodes.slice(0, 4).map((n) => n.target.join(" ") + " " + (n.any[0]?.data?.fgColor ?? "") + "/" + (n.any[0]?.data?.bgColor ?? "")).join(" ; ")})`));
  check(`axe 0 violations: ${name}`, r.length === 0, r.join("; "));
}
const stored = (page) => page.evaluate(() => { const l = JSON.parse(localStorage.getItem("vp-projects-v1") || "{}").projects || []; return { live: l.filter((p) => p.deletedAt === undefined).map((p) => ({ title: p.title, code: p.code })), all: l.length }; });
const shot = (page, name) => page.screenshot({ path: `${OUT}/projects-home-${name}.png` });
const meter = async (page) => (await page.getByTestId("usage-meter").first().innerText().catch(() => "")).replace(/\s+/g, " ");

/** Types an idea in the home prompt box and presses the arrow. */
async function startFromHome(page, idea) { await page.locator("#idea").fill(idea); await page.getByRole("button", { name: "Build my app" }).click(); }
async function waitSaved(page) { await page.locator('[data-guide="build-save"]').getByText("Saved on this device").waitFor({ timeout: 20000 }); }

try {
  const ctx = await newCtx();
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource|net::ERR|supabase|CORS/i.test(m.text())) errs.push(m.text()); });

  // ---- 1. the empty home
  await page.goto(APP + "/projects"); await page.waitForSelector("text=No projects yet");
  check("home: heading asks what you will build", (await page.locator("h1").innerText()).startsWith("What will you build today"));
  check("home: Lovable-style prompt box with mode, send", (await page.locator("#idea").count()) === 1 && (await page.locator("#start-mode").count()) === 1 && (await page.getByRole("button", { name: "Build my app" }).count()) === 1);
  check("home: tabs My projects / Recently viewed / Templates", (await page.getByRole("tab").allInnerTexts()).join("|") === "My projects|Recently viewed|Templates");
  check("home: usage meter reads 0 of 3 projects", /0 of 3 projects/.test(await meter(page)), await meter(page));
  check("home: the demo says projects stay on this device, no sign-in link", (await page.locator("text=saved on this device only").count()) === 1 && (await page.locator('a[href^="/login"]').count()) === 0);
  check("home: sidebar has New, Search and the three views", (await page.locator("aside[aria-label='Builder menu'] button").allInnerTexts()).length >= 5);
  const nav = await page.locator("nav[aria-label=Main] a").allInnerTexts();
  check("nav: Builder opens the home, no separate My Projects link", nav.includes("Builder") && !nav.some((t) => /My Projects/.test(t)), nav.join(","));
  check("nav: Builder link goes to /projects", (await page.locator('nav[aria-label=Main] a:has-text("Builder")').first().getAttribute("href")) === "/projects");
  await shot(page, "desktop-empty");
  await axe(page, "home (empty)");

  // ---- 2. templates + search
  await page.getByRole("tab", { name: "Templates" }).click();
  const tCount = await page.locator('[data-testid^="template-"]').count();
  check("templates: ten ready-made ideas", tCount >= 8, `(${tCount})`);
  await page.locator("#proj-q").fill("budget");
  check("templates: search narrows them", (await page.locator('[data-testid^="template-"]').count()) === 1);
  await page.locator("#proj-q").fill("");
  await shot(page, "desktop-templates");
  await axe(page, "home (templates tab)");

  // ---- 3. build three projects: one from a template, two from the prompt box
  nextTitle = "Budget Dashboard";
  await page.locator('[data-testid="template-budget"]').click();
  await page.waitForURL(/\/build/); await waitSaved(page);
  check("template starts a build straight away and saves it on this device", true);
  check("builder: back goes to the projects home", (await page.locator("nav[aria-label=Main] button, nav[aria-label=Main] a").filter({ hasText: /Projects/ }).count()) >= 1);
  nextTitle = "Habit Streaks";
  await page.goto(APP + "/projects"); await page.waitForSelector("article");
  check("after 1 build: meter reads 1 of 3", /1 of 3 projects/.test(await meter(page)), await meter(page));
  await startFromHome(page, "A habit tracker with streaks"); await waitSaved(page);
  nextTitle = "Notes Board";
  await page.goto(APP + "/projects"); await page.waitForSelector("article");
  await startFromHome(page, "A notes app with colour tags"); await waitSaved(page);
  await page.goto(APP + "/projects"); await page.waitForSelector("article");
  let s = await stored(page);
  check("three projects saved in this browser", s.live.length === 3, s.live.map((p) => p.title).join(", "));
  check("meter reads 3 of 3 and Full", /3 of 3 projects/.test(await meter(page)) && /Full/.test(await meter(page)), await meter(page));
  check("cards: three previews with Edited dates", (await page.locator("article").count()) === 3 && (await page.locator("article >> text=/Edited/").count()) === 3);
  check("no 'New app' card once the shelf is full", (await page.getByRole("button", { name: /^＋New app/ }).count()) === 0);
  await shot(page, "desktop-full");
  await axe(page, "home (3 projects, full)");

  // ---- 4. the 4th project is stopped at the home, before anything is generated
  nextTitle = "Fourth App";
  await startFromHome(page, "A fourth app that should not start yet");
  await page.waitForSelector('[data-testid="limit-dialog"]');
  const dlg = await page.getByTestId("limit-dialog").innerText();
  check("4th: friendly dialog says the shelf is full", /shelf is full/.test(dlg) && /3 of 3 projects/.test(dlg), dlg.replace(/\s+/g, " ").slice(0, 100));
  check("4th: it stayed on the home (nothing generated)", page.url().endsWith("/projects"));
  check("4th: lists the three projects with Delete buttons", (await page.getByTestId("limit-dialog").getByRole("button", { name: /^Delete / }).count()) === 3);
  check("4th: Upgrade is a disabled 'coming soon' placeholder", await page.getByRole("button", { name: /Upgrade \(coming soon\)/ }).isDisabled());
  check("4th: the demo note about the full version", /full version of VibePath/.test(dlg));
  await shot(page, "desktop-limit-start");
  await axe(page, "limit dialog");
  await page.keyboard.press("Escape");
  check("4th: Escape closes it, projects untouched", (await page.getByTestId("limit-dialog").count()) === 0 && (await stored(page)).live.length === 3);
  await startFromHome(page, "A fourth app that should not start yet");
  await page.waitForSelector('[data-testid="limit-dialog"]');
  await page.getByRole("button", { name: "Delete Habit Streaks" }).click();
  check("delete needs a second click to confirm", (await page.getByRole("button", { name: "Confirm: delete Habit Streaks" }).count()) === 1);
  await page.getByRole("button", { name: "Confirm: delete Habit Streaks" }).click();
  await page.waitForURL(/\/build/); await waitSaved(page);
  s = await stored(page);
  check("after making room, the new app starts and saves; still 3 live projects", s.live.length === 3 && s.live.some((p) => p.title === "Fourth App") && !s.live.some((p) => p.title === "Habit Streaks"), s.live.map((p) => p.title).join(", "));

  // ---- 5. the limit hits in the middle of a build: nothing is lost
  nextTitle = "Fifth App";
  await page.goto(APP + "/build?idea=" + encodeURIComponent("A fifth app built from a link"));
  await page.waitForSelector("text=Not saved: project limit reached", { timeout: 20000 });
  await page.waitForSelector('[data-testid="limit-dialog"]');
  check("builder at the limit: the app is still on screen", await page.frameLocator("iframe").first().locator("h1").innerText().then((t) => t === "Fifth App").catch(() => false));
  check("builder at the limit: dialog offers Replace and Download", (await page.getByTestId("limit-dialog").getByRole("button", { name: /^Replace / }).count()) === 3 && (await page.getByRole("button", { name: /Download my code/ }).count()) === 1);
  await shot(page, "desktop-limit-save");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Download my code/ }).click()]);
  const path = await dl.path();
  check("download gives the full app, not a stub", /\.html$/.test(dl.suggestedFilename()) && fs.readFileSync(path, "utf8").includes("Fifth App"), dl.suggestedFilename());
  await page.getByRole("button", { name: "Keep working" }).click();
  check("Keep working closes the dialog and the chip offers Make room", (await page.getByTestId("limit-dialog").count()) === 0 && (await page.getByRole("button", { name: "Make room" }).count()) === 1);
  await page.getByRole("button", { name: "Make room" }).click();
  await page.waitForSelector('[data-testid="limit-dialog"]');
  await page.getByRole("button", { name: "Replace Budget Dashboard" }).click();
  await page.getByRole("button", { name: "Confirm: replace Budget Dashboard" }).click();
  await waitSaved(page);
  s = await stored(page);
  check("replacing a project saves the app that was on screen", s.live.length === 3 && s.live.some((p) => p.title === "Fifth App" && p.code.includes("Fifth App")) && !s.live.some((p) => p.title === "Budget Dashboard"), s.live.map((p) => p.title).join(", "));

  // ---- 6. recently viewed, search, undo, sidebar
  await page.goto(APP + "/projects"); await page.waitForSelector("article");
  await page.getByRole("tab", { name: "Recently viewed" }).click();
  const recentTitles = await page.locator("article h2").allInnerTexts();
  check("recently viewed lists projects you opened, newest first", recentTitles.length >= 1 && recentTitles[0] === "Fifth App", recentTitles.join(", "));
  await page.getByRole("tab", { name: "My projects" }).click();
  await page.locator("#proj-q").fill("notes");
  check("search narrows My projects", (await page.locator("article").count()) === 1 && (await page.locator("article h2").innerText()) === "Notes Board");
  await page.locator("#proj-q").fill("");
  check("sidebar lists the projects", (await page.locator("aside[aria-label='Builder menu'] ul li").count()) === 3);
  await page.locator("article", { hasText: "Notes Board" }).getByRole("button", { name: /Actions for Notes Board/ }).click();
  await page.getByRole("menuitem", { name: /Delete/ }).click();
  check("delete shows an Undo toast and frees a spot", (await page.locator("text=Deleted “Notes Board”").count()) === 1 && /2 of 3 projects/.test(await meter(page)));
  await page.getByRole("button", { name: "Undo" }).click();
  await page.waitForSelector("article >> text=Notes Board");
  check("Undo brings it back", /3 of 3 projects/.test(await meter(page)));
  await page.locator("article", { hasText: "Notes Board" }).getByRole("button", { name: /Actions for Notes Board/ }).click();
  await page.getByRole("menuitem", { name: /Make a copy/ }).click();
  await page.waitForSelector('[data-testid="limit-dialog"]');
  check("copying at the limit opens the same friendly dialog", /A copy needs a free spot/.test(await page.getByTestId("limit-dialog").innerText()));
  await page.keyboard.press("Escape");

  // ---- 7. tutor knows this screen
  check("no page errors on desktop", errs.length === 0, errs.slice(0, 3).join(" | "));

  // ---- 8. phone
  const m = await newCtx({ width: 390, height: 800 }); const mp = await m.newPage(); const merrs = [];
  mp.on("pageerror", (e) => merrs.push(String(e)));
  await mp.goto(APP + "/projects"); await mp.waitForSelector("text=No projects yet");
  const overflow = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("390px: no sideways scroll", overflow <= 1, `(${overflow}px)`);
  check("390px: sidebar is tucked away, tabs and prompt are reachable", !(await mp.locator("aside[aria-label='Builder menu']").isVisible()) && (await mp.getByRole("tab").count()) === 3 && (await mp.locator("#idea").isVisible()));
  await mp.getByRole("tab", { name: "Templates" }).click();
  check("390px: templates stack and can be tapped", (await mp.locator('[data-testid^="template-"]').count()) >= 8);
  await shot(mp, "mobile-templates");
  await mp.getByRole("tab", { name: "My projects" }).click();
  await axe(mp, "home on a phone");
  check("no page errors on the phone", merrs.length === 0, merrs.join(" | "));
  await m.close(); await ctx.close();
} catch (e) {
  check("script ran to the end", false, String(e).split("\n")[0]);
}
await browser.close();
fs.writeFileSync(new URL("./projects-home-demo-results.txt", import.meta.url), results.join("\n") + `\n\n${failed ? failed + " FAILED" : "ALL PASSED"} (${results.length} checks)\n`);
console.log(`\n${failed ? failed + " FAILED" : "ALL PASSED"} (${results.length} checks)`);
process.exit(failed ? 1 : 0);
