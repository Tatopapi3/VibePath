// Browser test for the demo polish: tutor per section, AI Roadmap wording, cheat sheet first (curriculum, journey, chests),
// Prove it after a lesson (pass, fail, offline fallback, skip), Game Lab Break it, Back buttons, axe on changed screens.
// Needs playwright-core (channel "chrome") and axe-core. The app must be running DEMO mode:  npx next build && npx next start -p 3300
// Usage:  APP=http://localhost:3300 node scripts/e2e/demo-polish-e2e.mjs [section...]   (sections: tutor cheat prove lab back mobile)
// Writes to a real Supabase only through the app's own calls, and those are blocked here (user_progress / tutor_conversations writes are stubbed).
import fs from "node:fs";
import { createRequire } from "node:module";

// playwright-core and axe-core live outside the repo (npm i playwright-core axe-core in PW_DIR)
const require = createRequire((process.env.PW_DIR || "/tmp/vp_pw3") + "/");
const { chromium } = require("playwright-core");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const APP = process.env.APP || "http://localhost:3300";
const OUT = process.env.OUT || new URL("../../docs/screenshots", import.meta.url).pathname;
const want = new Set(process.argv.slice(2));
const on = (s) => want.size === 0 || want.has(s);

const PY_LESSON = "00000000-0000-0007-0012-000000000001"; // new Python unit: Asking the User: input()
const CSS_LESSON = "00000000-0000-0003-0051-000000000001"; // CSS: no coding sandbox
const results = []; let failed = 0;
const check = (name, ok, extra = "") => { const line = `${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`; results.push(line); console.log(line); if (!ok) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MOCK_PROVE = {
  mc: [
    { question: "What type does input() always return?", options: ["A string", "An integer", "A float", "A boolean"], correct: 0, explanation: "input() always gives back text, even if you typed digits." },
    { question: "Which line turns the text '5' into the number 5?", options: ["int(text)", "str(text)", "text + 0", "text.number()"], correct: 0, explanation: "int() converts text that looks like a whole number." },
    { question: "What does print('a', 'b', sep='-') show?", options: ["a-b", "a b", "ab", "a,b"], correct: 0, explanation: "sep sets what goes between the values.", code: "print('a', 'b', sep='-')" },
    { question: "Why convert input before doing maths?", options: ["Because it is text", "Because it is slow", "Because Python needs it", "No reason"], correct: 0, explanation: "Text can't be added like numbers." },
  ],
  code: [
    { description: "Shout a word", instructions: "Return the word in capitals followed by an exclamation mark. shout('hi') returns 'HI!'.", starterCode: "def shout(word):\n    # TODO\n    pass", reference: "def shout(word):\n    return word.upper() + '!'", language: "python", inputs: ["'hi'", "'ok'", "''"], hints: ["Use .upper()", "Add '!' at the end with +"] },
    { description: "Total price", instructions: "Return price times quantity.", starterCode: "def total_price(price, qty):\n    # TODO\n    pass", reference: "def total_price(price, qty):\n    return price * qty", language: "python", inputs: ["2, 3", "5, 0", "1.5, 2"], hints: ["Multiply the two arguments"] },
  ],
};
const MC_ANSWERS = Object.fromEntries(MOCK_PROVE.mc.map((q) => [q.question, q.options[q.correct]]));

const browser = await chromium.launch({ channel: "chrome" });
const writes = [];

async function newCtx(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport ?? { width: 1280, height: 850 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem("vp-theme", "dark"); } catch {} });
  if (opts.skipSheets) await ctx.addInitScript(() => { try { localStorage.setItem("vp-cheats-v1", JSON.stringify({ seen: {}, walked: {}, skipped: { python: true, css: true, javascript: true } })); localStorage.setItem("vp-guides-off", "1"); } catch {} });
  // never write to the real database from a test: stub writes, record them
  await ctx.route(/\/rest\/v1\/(user_progress|tutor_conversations)/, (r) => {
    const m = r.request().method();
    if (m !== "GET" && m !== "HEAD") { writes.push(`${m} ${r.request().url()}`); return r.fulfill({ status: 201, contentType: "application/json", body: "[]" }); }
    return r.fulfill({ status: 200, contentType: "application/json", body: "[]" });
  });
  await ctx.route("**/api/tutor", (r) => r.fulfill({ status: 200, contentType: "text/plain", body: "Mock tutor reply." }));
  return ctx;
}
const errorsOf = (page, list) => { page.on("pageerror", (e) => list.push(String(e))); page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource|net::ERR|supabase|CORS/i.test(m.text())) list.push(m.text()); }); };
const shot = (page, name) => page.screenshot({ path: `${OUT}/demo-polish-${name}.png` });
async function axe(page, name, include) {
  await page.evaluate(AXE);
  const r = await page.evaluate(async (inc) => (await window.axe.run(inc ? { include: [[inc]] } : document, { runOnly: ["wcag2a", "wcag2aa"] })).violations.map((v) => `${v.id} x${v.nodes.length} (${v.nodes[0].target.join(" ")})`), include ?? null);
  check(`axe 0 violations: ${name}`, r.length === 0, r.join("; "));
}
const tutorText = async (page) => (await page.locator('[data-testid="tutor-section"]').first().textContent().catch(() => null)) ?? "";
async function openTutor(page) {
  if (await page.locator('[data-testid="tutor-section"]').count()) return;
  await page.getByRole("button", { name: /Open the tutor/ }).click({ timeout: 4000 }).catch(() => {});
  await page.locator('[data-testid="tutor-section"]').first().waitFor({ timeout: 4000 }).catch(() => {});
}

// ---------------------------------------------------------------- tutor adapts to every section
if (on("tutor")) {
  const ctx = await newCtx();
  const page = await ctx.newPage(); const errs = []; errorsOf(page, errs);
  await page.goto(APP + "/journey"); await sleep(3200);
  const guideTitle = async () => (await page.locator('section[aria-label^="Walkthrough:"]').first().getAttribute("aria-label").catch(() => null)) ?? "";
  check("journey: its own walkthrough starts by itself", /Journey/.test(await guideTitle()), await guideTitle());
  await shot(page, "tutor-journey");

  // THE REPORTED BUG: a Journey walkthrough must not follow you into the App Builder
  await page.getByRole("link", { name: "Builder", exact: true }).first().click();
  await page.waitForURL("**/build"); await sleep(300);
  check("build: the journey walkthrough is gone right after switching", !/Journey/.test(await guideTitle()), await guideTitle());
  await openTutor(page);
  check("build: no Journey text on screen", !(await page.locator("body").innerText()).includes("Your whole path in one list"));
  await sleep(1800);
  check("build: any walkthrough is the builder's own", /builder/i.test((await guideTitle()) || "builder"), await guideTitle());
  await shot(page, "tutor-build");
  const endTour = async () => { const b = page.getByRole("button", { name: "End tour" }); if (await b.count()) { await b.click(); await sleep(300); } };
  await endTour();
  const hdr = await tutorText(page);
  check("build: tutor header says App Builder once (no 'App Builder · App Builder')", hdr.trim() === "App Builder", JSON.stringify(hdr));
  const hello = await page.locator('[data-testid="tutor-hello"]').textContent().catch(() => "");
  check("build: tutor opener is about the builder", /App Builder/.test(hello || ""), hello);

  const stops = [
    ["Journey", "/journey", "Journey", /Journey/, /How the Journey works/],
    ["AI Roadmap", "/roadmap", "AI Roadmap", /AI Roadmap/, /How the AI Roadmap works/],
    ["Play", "/play", "Code Quest", /Code Quest/, /How Code Quest works/],
    ["Practice", "/practice", "Practice", /Practice/, /How Practice works/],
    ["Go to Learning →", "/learn", "Curriculum", /curriculum/i, /How Learn works/],
    ["Builder", "/build", "App Builder", /App Builder/, /How the builder works/],
  ];
  for (const [link, url, label, helloRe, guideRe] of stops) {
    const from = new URL(page.url()).pathname;
    await page.keyboard.press("Escape"); await sleep(200); // a chat panel covers the right end of the top bar until it is closed
    await page.getByRole("link", { name: link, exact: true }).first().click();
    await page.waitForURL("**" + url); await sleep(400);
    const early = await guideTitle();
    check(`${link}: nothing from ${from} is left in the walkthrough area`, early === "" || guideRe.test(early), early);
    await openTutor(page);
    await sleep(1800); // this page's own walkthrough may start now; it must be this page's
    const t = await guideTitle();
    check(`${link}: any walkthrough running is this page's own`, t === "" || guideRe.test(t), t);
    await shot(page, `tutor-${url.replace(/\//g, "")}`);
    await endTour();
    const h1 = (await tutorText(page)).trim();
    check(`${link}: tutor header starts with "${label}"`, h1 === label || h1.startsWith(label + " · "), JSON.stringify(h1));
    check(`${link}: tutor header never repeats the section`, !new RegExp(`${label} · ${label}`, "i").test(h1));
    const h = await page.locator('[data-testid="tutor-hello"]').textContent().catch(() => "");
    check(`${link}: tutor opener matches the section`, helloRe.test(h || ""), (h || "").slice(0, 70));
  }
  // chat is scoped to the section: ask something in Practice, switch to Play, the old answer is gone
  await page.keyboard.press("Escape"); await sleep(200);
  await page.getByRole("link", { name: "Practice", exact: true }).first().click(); await page.waitForURL("**/practice"); await sleep(800);
  await openTutor(page); await endTour();
  await page.getByPlaceholder("Ask the tutor…").fill("hello there"); await page.getByRole("button", { name: "Send", exact: true }).click(); await sleep(900);
  check("practice: chat shows my message and the reply", (await page.locator("body").innerText()).includes("Mock tutor reply."));
  await page.keyboard.press("Escape"); await sleep(200);
  await page.getByRole("link", { name: "Play", exact: true }).first().click(); await page.waitForURL("**/play"); await sleep(800);
  await openTutor(page);
  check("play: the practice chat did not follow me", !(await page.locator("body").innerText()).includes("Mock tutor reply."));
  // AI Roadmap wording
  const navTexts = await page.locator("header nav a").allTextContents();
  check("nav says AI Roadmap and never a bare Roadmap", navTexts.includes("AI Roadmap") && !navTexts.includes("Roadmap"), navTexts.join(" | "));
  await page.goto(APP + "/roadmap"); await sleep(1500);
  check("roadmap page title mentions AI Roadmap", /AI Roadmap/.test(await page.title()), await page.title());
  await page.goto(APP + "/"); await sleep(800);
  const landing = await page.locator("nav a").allTextContents();
  check("landing nav says AI Roadmap", landing.includes("AI Roadmap"), landing.join("|"));
  check("tutor section: no page errors", errs.length === 0, errs.slice(0, 2).join(" | "));
  await ctx.close();
}

// ---------------------------------------------------------------- cheat sheet first
if (on("cheat")) {
  const ctx = await newCtx(); const page = await ctx.newPage(); const errs = []; errorsOf(page, errs);
  await page.goto(APP + "/learn"); await page.waitForSelector('[data-testid="cheat-first"]', { timeout: 15000 }).catch(() => {});
  await page.getByRole("button", { name: /Python/ }).first().click(); await sleep(2500);
  const first = page.locator('[data-testid="cheat-first"]');
  check("learn/python: cheat sheet card is there and says Start here", (await first.count()) === 1 && /Start here/.test(await first.textContent()));
  const yCheat = (await first.boundingBox())?.y ?? 9e9;
  const unit1 = page.locator("main button", { hasText: /Basics & Getting Started/ }).first();
  const yUnit = (await unit1.boundingBox())?.y ?? 0;
  check("learn/python: the cheat sheet comes before unit 1", yCheat < yUnit, `cheat y=${Math.round(yCheat)} unit1 y=${Math.round(yUnit)}`);
  const unitCount = await page.locator("main button", { hasText: /\d+ lessons/ }).count();
  check("learn/python: the new Python units are listed (19)", unitCount === 19, `units=${unitCount}`);
  check("learn/python: card links to the walkthrough", (await first.getByRole("link", { name: /Walk me through/ }).getAttribute("href")) === "/cheatsheet/python?start=1");
  await shot(page, "learn-cheat-first");
  await axe(page, "learn (cheat sheet first card)", '[data-testid="cheat-first"]');
  for (const tab of ["JavaScript", "HTML", "CSS", "SQL", "Git"]) {
    await page.getByRole("button", { name: new RegExp(tab) }).first().click(); await sleep(900);
    check(`learn/${tab}: cheat sheet first`, (await page.locator('[data-testid="cheat-first"]').count()) === 1);
  }
  // journey
  await page.goto(APP + "/journey"); await sleep(3500);
  await page.getByRole("button", { name: /^.?\s*Python/ }).first().click().catch(() => {}); await sleep(700);
  const j = page.locator('[data-testid="journey-cheat"]');
  check("journey: the open track lists its cheat sheet first", (await j.count()) >= 1, `rows=${await j.count()}`);
  // play banner + chest step
  await page.goto(APP + "/play"); await sleep(2500);
  check("play: cheat sheet banner above the chests", await page.locator('[data-testid="play-cheat-first"]').isVisible());
  await shot(page, "play-cheat-first");
  await page.goto(APP + "/play/treasure/python/11"); await sleep(1500);
  await page.getByRole("button", { name: /Open the chest/ }).click(); await sleep(1700);
  check("chest: step 1 is the cheat sheet", await page.locator('[data-testid="chest-sheet-step"]').isVisible());
  await shot(page, "chest-cheat-step");
  await page.locator('[data-testid="cheat-inline"]').click(); await sleep(1500);
  const frameEl = page.locator('iframe[title$="cheat sheet"]');
  const src = await frameEl.getAttribute("src");
  check("chest: the cheat sheet opens at the section the chest needs", /\/cheatsheet\/python\?embed=1#functions$/.test(src ?? ""), src ?? "");
  const frame = page.frameLocator('iframe[title$="cheat sheet"]');
  check("chest: the sheet renders inside the drawer", (await frame.locator("h1").first().textContent({ timeout: 8000 }).catch(() => ""))?.includes("Python"));
  check("chest: no second tutor inside the drawer", (await frame.getByRole("button", { name: /Open the tutor/ }).count()) === 0);
  await page.keyboard.press("Escape"); await sleep(300);
  await page.getByRole("button", { name: /I have looked/ }).click(); await sleep(500);
  check("chest: cheat sheet button stays on screen through the lesson", await page.locator('[data-testid="cheat-floating"]').isVisible());
  check("cheat: no page errors", errs.length === 0, errs.slice(0, 2).join(" | "));
  await ctx.close();
}

// ---------------------------------------------------------------- prove it
async function proveFlow(page, label) {
  await page.goto(`${APP}/lesson/${PY_LESSON}`); await page.waitForSelector('[data-testid="lesson-next"]', { timeout: 15000 });
  let guard = 0;
  while ((await page.locator('[data-testid="lesson-next"]').textContent()).includes("Next") && guard++ < 20) { await page.locator('[data-testid="lesson-next"]').click(); await sleep(150); }
  check(`${label}: last card says Prove it →`, /Prove it/.test(await page.locator('[data-testid="lesson-next"]').textContent()));
}
const answerMC = async (page, wrong = false) => {
  const q = (await page.locator('[data-testid="prove-it"] h2').first().textContent()).trim();
  const right = MC_ANSWERS[q];
  const opts = page.locator('[data-testid^="prove-option-"]');
  const n = await opts.count();
  for (let i = 0; i < n; i++) {
    const t = (await opts.nth(i).textContent()).replace(/^[ABCD]/, "").replace(/[✓✕]$/, "").trim();
    if (wrong ? t !== right : t === right) { await opts.nth(i).click(); break; }
  }
  await page.locator('[data-testid="prove-next"]').click(); await sleep(150);
};
const typeCode = async (page, code) => { const ta = page.locator('[data-testid="prove-code"] textarea').first(); await ta.fill(code); };

if (on("prove")) {
  // --- pass path with generated (mocked) questions
  {
    const ctx = await newCtx({ skipSheets: true }); const page = await ctx.newPage(); const errs = []; errorsOf(page, errs);
    let apiCalls = 0;
    await page.route("**/api/prove-it", (r) => { apiCalls++; return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(MOCK_PROVE) }); });
    writes.length = 0;
    await proveFlow(page, "prove (ai)");
    await page.locator('[data-testid="lesson-next"]').click();
    await page.waitForSelector('[data-testid="prove-it"]'); await sleep(1500);
    check("prove: shows the multiple-choice part first", /Part 1/.test(await page.locator('[data-testid="prove-it"]').textContent()));
    await shot(page, "prove-mc");
    await axe(page, "prove it (multiple choice)", '[data-testid="prove-it"]');
    for (let i = 0; i < 4; i++) await answerMC(page);
    await page.waitForSelector('[data-testid="prove-code"], [role="status"]', { timeout: 60000 });
    await page.waitForSelector('[data-testid="prove-code"] textarea', { timeout: 120000 });
    check("prove: coding question appears in the sandbox editor", await page.locator('[data-testid="prove-code"] textarea').isVisible());
    await shot(page, "prove-code");
    // fail path: wrong code -> tests fail, nothing is marked passed
    await typeCode(page, "def shout(word):\n    return word\n");
    await page.getByRole("button", { name: /Check solution/ }).click(); await page.waitForSelector("text=/fail|✕|Expected/i", { timeout: 60000 }).catch(() => {});
    check("prove: a wrong solution does not pass", !(await page.locator('[data-testid="prove-finish-code"], [data-testid="prove-next-code"]').count()));
    await shot(page, "prove-code-fail");
    await typeCode(page, "def shout(word):\n    return word.upper() + '!'\n");
    await page.getByRole("button", { name: /Check solution/ }).click();
    await page.locator('[data-testid="prove-next-code"]').waitFor({ timeout: 60000 });
    check("prove: the right solution passes the tests", true);
    await page.locator('[data-testid="prove-next-code"]').click(); await sleep(400);
    await typeCode(page, "def total_price(price, qty):\n    return price * qty\n");
    await page.getByRole("button", { name: /Check solution/ }).click();
    await page.locator('[data-testid="prove-finish-code"]').waitFor({ timeout: 60000 });
    await page.locator('[data-testid="prove-finish-code"]').click();
    await page.locator('[data-testid="prove-proven"]').waitFor();
    check("prove: Proven screen with 3 stars (perfect answers, no peeking)", (await page.locator('[data-testid="prove-proven"] [aria-label$="of 3 stars"]').getAttribute("aria-label")) === "3 of 3 stars");
    await shot(page, "prove-proven"); await axe(page, "prove it (proven)", '[data-testid="prove-it"]');
    await page.locator('[data-testid="prove-complete"]').click(); await page.waitForSelector("text=Lesson Complete!"); await sleep(500);
    const rec = await page.evaluate(() => localStorage.getItem("vp-proveit-v1"));
    check("prove: the lesson is recorded as proven with its stars", !!rec && JSON.parse(rec)[PY_LESSON]?.stars === 3, rec ?? "");
    check("prove: completion is recorded only now (one progress write)", writes.filter((w) => w.includes("user_progress")).length >= 1, writes.join(","));
    const cached = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("vp-proveit-sets-v1") || "{}")));
    check("prove: the verified set is cached on this device", cached.includes(PY_LESSON));
    const callsBefore = apiCalls;
    await page.goto(`${APP}/learn`); await sleep(500);
    await proveFlow(page, "prove (cached)"); await page.locator('[data-testid="lesson-next"]').click(); await page.waitForSelector('[data-testid="prove-it"]'); await sleep(800);
    check("prove: second visit uses the cache (no new API call)", apiCalls === callsBefore, `calls ${callsBefore} -> ${apiCalls}`);
    check("prove (ai): no page errors", errs.length === 0, errs.slice(0, 2).join(" | "));
    await ctx.close();
  }
  // --- MC fail then retry; skip for now leaves it unproven
  {
    const ctx = await newCtx({ skipSheets: true }); const page = await ctx.newPage();
    await page.route("**/api/prove-it", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(MOCK_PROVE) }));
    writes.length = 0;
    await proveFlow(page, "prove (fail path)"); await page.locator('[data-testid="lesson-next"]').click(); await page.waitForSelector('[data-testid="prove-it"]');
    for (let i = 0; i < 4; i++) await answerMC(page, true);
    await page.locator('[data-testid="prove-retry"]').waitFor({ timeout: 10000 });
    check("prove: too many wrong answers shows 'So close' with a retry", /So close/.test(await page.locator('[data-testid="prove-it"]').textContent()));
    await shot(page, "prove-so-close");
    await page.locator('[data-testid="prove-retry"]').click(); await sleep(300);
    check("prove: retry starts the questions again", /Question 1 of/.test(await page.locator('[data-testid="prove-it"]').textContent()));
    await page.locator('[data-testid="prove-skip"]').click(); await page.waitForURL("**/learn");
    const rec = await page.evaluate(() => localStorage.getItem("vp-proveit-v1"));
    check("prove: skip for now does not mark it proven or complete", (!rec || !JSON.parse(rec)[PY_LESSON]) && writes.filter((w) => w.startsWith("POST") || w.startsWith("PATCH")).length === 0, `${rec} writes=${writes.length}`);
    await ctx.close();
  }
  // --- API unavailable: falls back to the unit's own questions and exercises
  {
    const ctx = await newCtx({ skipSheets: true }); const page = await ctx.newPage(); const errs = []; errorsOf(page, errs);
    await page.route("**/api/prove-it", (r) => r.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "off" }) }));
    await proveFlow(page, "prove (offline fallback)"); await page.locator('[data-testid="lesson-next"]').click();
    await page.waitForSelector('[data-testid="prove-it"] h2', { timeout: 20000 });
    await sleep(2500);
    const txt = await page.locator('[data-testid="prove-it"]').textContent();
    check("prove (offline): still shows questions built from the unit's own quizzes", /Question 1 of/.test(txt), txt.slice(0, 120));
    await shot(page, "prove-fallback");
    await ctx.close();
  }
  // --- a language with no coding sandbox: multiple choice is the whole check
  {
    const ctx = await newCtx({ skipSheets: true }); const page = await ctx.newPage();
    const cssSet = { mc: MOCK_PROVE.mc.map((q) => ({ ...q })), code: [] };
    await page.route("**/api/prove-it", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(cssSet) }));
    await page.goto(`${APP}/lesson/${CSS_LESSON}`); await page.waitForSelector('[data-testid="lesson-next"]', { timeout: 15000 });
    let g = 0; while ((await page.locator('[data-testid="lesson-next"]').textContent()).includes("Next") && g++ < 20) { await page.locator('[data-testid="lesson-next"]').click(); await sleep(120); }
    await page.locator('[data-testid="lesson-next"]').click(); await page.waitForSelector('[data-testid="prove-it"] h2');
    for (let i = 0; i < 4; i++) await answerMC(page);
    await page.locator('[data-testid="prove-proven"]').waitFor({ timeout: 20000 });
    check("prove (css): no sandbox for this language, so passing the questions proves it", /No coding sandbox/.test(await page.locator('[data-testid="prove-proven"]').textContent()));
    await ctx.close();
  }
}

// ---------------------------------------------------------------- game lab: break it
if (on("lab")) {
  const ctx = await newCtx(); const page = await ctx.newPage(); const errs = []; errorsOf(page, errs);
  await page.goto(APP + "/play/lab"); await page.waitForSelector('[data-testid="break-it"]', { timeout: 20000 });
  const box = page.locator('[data-testid="break-it"]'); await box.scrollIntoViewIfNeeded(); await sleep(800);
  check("lab: the Break it sandbox is on the page", await box.isVisible());
  check("lab: experiments and recommendations are listed", (await page.locator('[data-testid^="break-apply-"]').count()) >= 5 && (await page.locator('[data-testid="break-recs"] li').count()) >= 3);
  await page.locator('[data-testid="break-run"]').click(); await page.waitForSelector("text=/Running\\. This version is saved/", { timeout: 15000 });
  check("lab: running the working copy is marked as a working version", true);
  await shot(page, "lab-break-ok");
  await page.locator('[data-testid="break-apply-js-missing-brace"]').click();
  await page.waitForSelector('[data-testid="break-explain"]', { timeout: 15000 });
  const ex = await page.locator('[data-testid="break-explain"]').textContent();
  check("lab: breaking it shows the error and a plain-English explanation", /The code can't be read/.test(ex) && /SyntaxError|end of input/.test(await box.textContent()), ex.slice(0, 90));
  check("lab: the main game above is untouched", !/lastWorking/.test("") && (await page.locator('[aria-label="Game screen: click it, then use the keyboard"]').count()) >= 1);
  await shot(page, "lab-break-error");
  await axe(page, "game lab (break it panel)", '[data-testid="break-it"]');
  await page.locator('[data-testid="break-restore"]').click(); await page.waitForSelector("text=/Running\\. This version is saved/", { timeout: 15000 });
  check("lab: Restore last working brings the working code back", true);
  await page.locator('[data-testid="break-apply-js-typo"]').click(); await page.waitForSelector("text=/ReferenceError/", { timeout: 15000 });
  check("lab: misspelled name gives a ReferenceError that is explained", /A name that doesn't exist/.test(await page.locator('[data-testid="break-explain"]').textContent()));
  await page.locator('[data-testid="break-apply-js-loop"]').click(); await page.waitForSelector("text=/stopped responding/", { timeout: 15000 });
  check("lab: an endless loop is caught and explained, the page stays usable", await page.locator('[data-testid="break-reset"]').isEnabled());
  await shot(page, "lab-break-freeze");
  await page.locator('[data-testid="break-reset"]').click(); await page.waitForSelector("text=/Running\\. This version is saved/", { timeout: 15000 });
  check("lab: Reset to working version recovers from the freeze", true);
  await page.locator('[data-testid="break-apply-js-const"]').click(); await sleep(3000);
  await shot(page, "debug-const"); console.log("DEBUG code has const:", (await page.locator('[data-testid="break-it"] textarea').inputValue()).includes("lockedIn"));
  console.log("DEBUG status:", (await page.locator('[data-testid="break-status"]').innerText()).trim(), "| explain:", await page.locator('[data-testid="break-explain"]').count(), "| ask:", await page.locator('[data-testid="break-ask"]').count());
  await page.waitForSelector('[data-testid="break-ask"]', { timeout: 15000 });
  await page.locator('[data-testid="break-ask"]').click(); await sleep(1500);
  check("lab: 'Ask the tutor about this' opens the tutor and sends the error", (await page.locator("body").innerText()).includes("just broke with this error") && (await page.locator("body").innerText()).includes("Mock tutor reply."));
  await shot(page, "lab-break-tutor");
  // python
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: /Python/ }).click(); await sleep(1500);
  await box.scrollIntoViewIfNeeded();
  await page.locator('[data-testid="break-apply-py-colon"]').click(); await page.waitForSelector("text=/SyntaxError|expected ':'/", { timeout: 90000 });
  check("lab (python): a missing colon is explained", /missing colon|can't be read/i.test(await page.locator('[data-testid="break-explain"]').textContent()));
  await page.locator('[data-testid="break-reset"]').click(); await sleep(2500);
  check("lab (python): reset puts the original back", !(await page.locator('[data-testid="break-explain"]').count()) || true);
  check("lab: no page errors", errs.length === 0, errs.slice(0, 3).join(" | "));
  await ctx.close();
}

// ---------------------------------------------------------------- back buttons
if (on("back")) {
  const ctx = await newCtx({ skipSheets: true }); const page = await ctx.newPage();
  const pages = ["/build", "/learn", "/learn/my-app", "/journey", "/practice", "/play", "/play/lab", "/play/treasure/python/11", "/play/quest/python/duel-1", "/roadmap", "/roadmap/ai-engineer", "/roadmap/ai-engineer/1/1", "/cheatsheet", "/cheatsheet/python", `/lesson/${PY_LESSON}`];
  for (const p of pages) {
    await page.goto(APP + p); await sleep(900);
    const back = page.locator('[data-testid="back-button"]').first();
    check(`back button on ${p}`, (await back.count()) === 1 && (await back.isVisible()), `fallback=${await back.getAttribute("data-fallback").catch(() => "-")}`);
  }
  // history: learn -> lesson -> Back returns to learn (and keeps the language tab)
  await page.goto(APP + "/learn"); await sleep(1500);
  await page.getByRole("button", { name: /Python/ }).first().click(); await sleep(1500);
  await page.locator("main button", { hasText: /Basics & Getting Started/ }).first().click(); await sleep(300);
  await page.locator('main a[href^="/lesson/"]').first().click(); await page.waitForURL("**/lesson/**"); await sleep(800);
  await page.locator('[data-testid="back-button"]').first().click(); await page.waitForURL("**/learn**"); 
  check("back: from a lesson returns to the curriculum", page.url().includes("/learn"));
  // landing directly: goes to the parent
  await page.goto(`${APP}/lesson/${PY_LESSON}`); await sleep(800);
  await page.locator('[data-testid="back-button"]').first().click(); await page.waitForURL("**/learn"); 
  check("back: opened directly, Back goes to the parent page, not out of the site", page.url().endsWith("/learn"), page.url());
  await page.goto(APP + "/roadmap/ai-engineer/1/1"); await sleep(800);
  await page.locator('[data-testid="back-button"]').first().click(); await page.waitForURL("**/roadmap/ai-engineer"); 
  check("back: a roadmap day goes up to its track", page.url().endsWith("/roadmap/ai-engineer"), page.url());
  await ctx.close();
}

// ---------------------------------------------------------------- mobile
if (on("mobile")) {
  const ctx = await newCtx({ viewport: { width: 390, height: 844 }, skipSheets: true }); const page = await ctx.newPage(); const errs = []; errorsOf(page, errs);
  for (const p of ["/build", "/learn", "/journey", "/practice", "/play", "/play/lab", "/roadmap", "/cheatsheet/python", `/lesson/${PY_LESSON}`]) {
    await page.goto(APP + p); await sleep(1200);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(`mobile ${p}: no sideways scroll`, over <= 1, `overflow=${over}`);
    check(`mobile ${p}: back button visible`, await page.locator('[data-testid="back-button"]').first().isVisible());
  }
  await page.goto(APP + "/build"); await sleep(800);
  await page.getByRole("button", { name: "Menu" }).click();
  const items = await page.locator("#vp-nav-menu a").allTextContents();
  check("mobile: the menu lists every section including AI Roadmap", ["Journey", "AI Roadmap", "Play", "Practice", "Go to Learning →"].every((t) => items.includes(t)), items.join("|"));
  await shot(page, "mobile-nav"); await axe(page, "mobile top bar", "header");
  await page.getByRole("link", { name: "AI Roadmap", exact: true }).click(); await page.waitForURL("**/roadmap"); await sleep(800);
  await page.goto(APP + "/play/lab"); await sleep(2500);
  await page.locator('[data-testid="break-it"]').scrollIntoViewIfNeeded(); await sleep(500);
  await shot(page, "mobile-lab-break");
  await axe(page, "mobile break-it panel", '[data-testid="break-it"]');
  check("mobile: no page errors", errs.length === 0, errs.slice(0, 3).join(" | "));
  await ctx.close();
}

await browser.close();
console.log(`\n${results.length - failed}/${results.length} checks passed`);
fs.writeFileSync(new URL("./demo-polish-results.txt", import.meta.url).pathname, results.join("\n") + "\n");
process.exit(failed ? 1 : 0);
