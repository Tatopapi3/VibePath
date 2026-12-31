// Browser test for My Projects against scripts/e2e/mock-supabase.mjs (an in-memory fake of Supabase; never touches a real project).
// Needs playwright-core (channel "chrome"). Full build:  NEXT_PUBLIC_VP_MODE=full NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399 NEXT_PUBLIC_SUPABASE_ANON_KEY=anon next build && next start -p 3200
//   then  MODE=full node scripts/e2e/projects-e2e.mjs   (demo build: APP=http://localhost:3201 MODE=demo)
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import fs from "node:fs";

const APP = process.env.APP || "http://localhost:3200";
const MOCK = "http://127.0.0.1:54399";
const OUT = process.env.OUT || new URL("../../docs/screenshots", import.meta.url).pathname;
const MODE = process.env.MODE || "full";
const USER = { id: "11111111-1111-4111-8111-111111111111", aud: "authenticated", role: "authenticated", email: "ann@example.com", app_metadata: { provider: "email", providers: ["email"] }, user_metadata: { full_name: "Ann Tester" }, identities: [{ provider: "email" }], created_at: "2026-12-01T00:00:00Z" };
const b64url = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");
const jwt = `${b64url({ alg: "HS256", typ: "JWT" })}.${b64url({ sub: USER.id, role: "authenticated", exp: Math.floor(Date.now() / 1000) + 86400 })}.sig`;
const session = { access_token: jwt, refresh_token: "r", token_type: "bearer", expires_in: 86400, expires_at: Math.floor(Date.now() / 1000) + 86400, user: USER };
const cookie = { name: "sb-127-auth-token", value: "base64-" + b64url(session), url: APP };

const results = []; let failed = 0;
const check = (name, ok, extra = "") => { const line = `${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`; results.push(line); console.log(line); if (!ok) failed++; };
const until = async (pred, timeout = 15000) => { const t0 = Date.now(); for (;;) { const st = await api("/__state"); if (pred(st)) return st; if (Date.now() - t0 > timeout) return null; await new Promise((r) => setTimeout(r, 250)); } };
const api = (path, body) => fetch(MOCK + path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined).then((r) => r.json());

const page = (body, title = "App") => `<!doctype html><html><head><title>${title}</title></head><body style="font-family:sans-serif;padding:16px"><h1>${title}</h1>${body}</body></html>`;
const lessons = (code) => ({ title: "Todo lessons", summary: "s", concepts: ["button"], lessons: [1, 2, 3].map((n) => ({ id: `l${n}`, title: `Lesson ${n}`, concept: "button", language: "html", snippet: "<button id=\"go\">Go</button>", explanation: "A button is something you press to make the page do something.", whyItMatters: "Buttons are how people use your app.", tryIt: { task: "Change the text on the button.", hint: "Edit the words between the tags." }, quiz: [{ question: "What does a button do?", options: ["Runs on click", "Draws a line", "Stores a file", "Plays a song"], correct: 0, explanation: "Buttons react when you click them." }] })) });

const mock = spawn("node", [new URL("./mock-supabase.mjs", import.meta.url).pathname], { stdio: "inherit" });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ channel: "chrome" });
browser.on("disconnected", () => {});
const shot = (pg, name) => pg.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
const GEN_HTML = page('<button id="go">Go</button><p id="o">ready</p><script>document.getElementById("go").onclick=()=>{document.getElementById("o").textContent="clicked"}</script>', "Click Counter");
const buildApp = async (pg, text) => {
  await pg.getByRole("button", { name: /Just describe it/ }).click();
  await pg.locator("textarea").first().fill(text);
  await pg.getByRole("button", { name: /Build it/ }).click();
};
const mockGenerate = (pg) => pg.route("**/api/generate", (r) => r.fulfill({ status: 200, contentType: "text/html", body: GEN_HTML }));

try {
  if (MODE === "full") {
    await api("/__reset");
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } }); ctx.setDefaultTimeout(12000); await ctx.addInitScript(() => { try { localStorage.setItem("vp-guides-off", "1"); } catch {} });
    const errors = [];
    // ---- 1. guest in the full build: projects stay in this browser
    const g = await ctx.newPage(); g.on("pageerror", (e) => errors.push(String(e)));
    await mockGenerate(g);
    await g.goto(`${APP}/projects`); await g.waitForSelector("text=No projects yet", { timeout: 15000 });
    check("guest sees the empty state", true);
    check("guest sees the 'live only in this browser' banner", await g.locator("text=live only in this browser").count() === 1);
    await shot(g, "projects-empty");
    await g.goto(`${APP}/build`);
    await buildApp(g, "a click counter app");
    await g.waitForSelector("text=Saved on this device", { timeout: 15000 }).catch(() => {});
    check("guest build autosaves to this device", await g.locator("text=Saved on this device").count() >= 1);
    const stored = await g.evaluate(() => JSON.parse(localStorage.getItem("vp-projects-v1") || "{}").projects?.length || 0);
    check("one project in this browser's storage", stored === 1, `(${stored})`);
    await shot(g, "projects-guest-builder");
    const guestCalls = (await api("/__state")).calls.filter((c) => c.includes("/rest/v1/projects") || c.includes("vp_create_project"));
    check("guest never writes projects to the server", guestCalls.length === 0, guestCalls.join(","));

    // ---- 2. sign in: import prompt offers the device project
    await ctx.addCookies([cookie]);
    await g.goto(`${APP}/projects`);
    await g.waitForSelector("[role=dialog]", { timeout: 15000 });
    const dlg = await g.locator("[role=dialog]").innerText();
    check("import step mentions projects saved on this device", /projects saved on this device/.test(dlg), dlg.replace(/\n/g, " | ").slice(0, 120));
    await shot(g, "projects-import");
    await g.getByRole("button", { name: "Import to my account" }).click();
    await g.waitForSelector("article", { timeout: 15000 });
    let st = await api("/__state");
    check("accepting imports it into the account (1 project, 1 version)", st.projects.length === 1 && st.versions.length === 1, `${st.projects.length}/${st.versions.length}`);
    check("device copy is still there (nothing deleted)", (await g.evaluate(() => JSON.parse(localStorage.getItem("vp-projects-v1") || "{}").projects?.length || 0)) === 1);
    await g.reload(); await g.waitForSelector("article");
    st = await api("/__state");
    check("reloading does not import twice", st.projects.length === 1);

    // ---- 3. library with seeded projects
    await api("/__seed", { projects: [
      { title: "Budget Buddy", prompt: "track my monthly spending", versions: [{ code: page("<p>one</p>", "Budget Buddy"), note: "Original idea" }, { code: page("<p>two</p>", "Budget Buddy"), note: "Add a chart" }], updated_at: new Date(Date.now() - 3600e3).toISOString(), is_public: false },
      { title: "Plant Reminder", prompt: "remind me to water plants", versions: [{ code: page("<button id=\"go\">Go</button>", "Plant Reminder"), note: "Original idea" }], curriculum: lessons(), updated_at: new Date(Date.now() - 86400e3).toISOString() },
    ] });
    await g.goto(`${APP}/projects`); await g.waitForSelector("article >> nth=2");
    check("library shows three projects", await g.locator("article").count() === 3);
    await shot(g, "projects-library");
    await g.fill("#proj-q", "plants");
    check("search narrows by idea", await g.locator("article").count() === 1);
    await g.fill("#proj-q", "zzz"); check("no match message", await g.locator("text=Nothing matches").count() === 1);
    await g.fill("#proj-q", "");
    await g.selectOption("#proj-sort", "title");
    check("sort by name puts Budget Buddy first", (await g.locator("article h2").first().innerText()) === "Budget Buddy");
    // rename
    await g.getByRole("button", { name: "Actions for Budget Buddy" }).click(); await g.getByRole("menuitem", { name: /Rename/ }).click();
    await g.fill("input[id^=rename-]", "Budget Pro"); await g.keyboard.press("Enter");
    await g.waitForSelector("h2:has-text('Budget Pro')");
    check("rename is saved in the account", (await api("/__state")).projects.some((p) => p.title === "Budget Pro"));
    // duplicate at the limit (3 of 3): the friendly dialog, nothing created
    await g.getByRole("button", { name: "Actions for Budget Pro" }).click(); await g.getByRole("menuitem", { name: /copy/ }).click();
    await g.waitForSelector("[data-testid=limit-dialog]");
    check("a copy at the limit opens the friendly dialog and creates nothing", /A copy needs a free spot/.test(await g.getByTestId("limit-dialog").innerText()) && (await api("/__state")).projects.filter((p) => !p.deleted_at).length === 3);
    await shot(g, "projects-limit-copy");
    await g.keyboard.press("Escape");
    // delete frees a spot (soft delete), and Undo cannot sneak past the limit
    await g.getByRole("button", { name: "Actions for Click Counter" }).click(); await g.getByRole("menuitem", { name: /Delete/ }).click();
    await g.waitForSelector("text=Deleted “Click Counter”");
    check("deleted project disappears and is soft-deleted", (await g.locator("h2:has-text('Click Counter')").count()) === 0 && !!(await api("/__state")).projects.find((p) => p.title === "Click Counter")?.deleted_at);
    check("meter drops to 2 of 3", /2 of 3 projects/.test(await g.getByTestId("usage-meter").first().innerText()));
    await g.getByRole("button", { name: "Actions for Budget Pro" }).click(); await g.getByRole("menuitem", { name: /copy/ }).click();
    await g.waitForSelector("h2:has-text('Copy of Budget Pro')");
    check("duplicate creates a copy with the newest code once there is room", (await api("/__state")).projects.some((p) => p.title === "Copy of Budget Pro" && p.code.includes("two")));
    await g.getByRole("button", { name: "Undo" }).click().catch(() => {});
    await g.waitForSelector("text=free plan keeps up to 3", { timeout: 8000 }).catch(() => {});
    check("Undo of the first delete is refused at the limit (3 live), with a clear message", !!(await api("/__state")).projects.find((p) => p.title === "Click Counter")?.deleted_at);
    await g.getByRole("button", { name: "Actions for Copy of Budget Pro" }).click(); await g.getByRole("menuitem", { name: /Delete/ }).click();
    await g.waitForSelector("text=Deleted “Copy of Budget Pro”");
    await g.getByRole("button", { name: "Undo" }).click();
    await g.waitForSelector("h2:has-text('Copy of Budget Pro')");
    check("undo brings back a project when there is room", (await api("/__state")).projects.find((p) => p.title === "Copy of Budget Pro")?.deleted_at === null);
    await g.getByRole("button", { name: "Actions for Copy of Budget Pro" }).click(); await g.getByRole("menuitem", { name: /Delete/ }).click();
    await g.waitForSelector("text=Deleted “Copy of Budget Pro”");
    // share
    await g.getByRole("button", { name: "Actions for Plant Reminder" }).click(); await g.getByRole("menuitem", { name: /Share/ }).click();
    await g.getByRole("button", { name: "Turn sharing on" }).click(); await g.waitForSelector("input[aria-label='Share link']");
    const link = await g.inputValue("input[aria-label='Share link']");
    check("share link is /p/<32 chars>", /\/p\/[a-z0-9]{32}$/.test(link), link);
    await shot(g, "projects-share");
    const pub = await ctx.newPage(); pub.on("pageerror", (e) => errors.push(String(e)));
    await pub.goto(link.replace(/^https?:\/\/[^/]+/, APP));
    await pub.waitForSelector("iframe[title*='shared app']");
    check("public page renders the app sandboxed, read-only", (await pub.locator("iframe").getAttribute("sandbox")) === "allow-scripts" && (await pub.locator("h1").innerText()).includes("Plant Reminder"));
    check("public page is noindex", (await pub.locator("meta[name=robots]").getAttribute("content"))?.includes("noindex"));
    const frame = pub.frameLocator("iframe"); await frame.locator("#go").click({ timeout: 5000 }).catch(() => {});
    await shot(pub, "projects-shared-page");
    await g.getByRole("button", { name: "Turn sharing off" }).click(); await g.waitForSelector("text=Sharing is off");
    const gone = await pub.goto(link.replace(/^https?:\/\/[^/]+/, APP));
    check("turning sharing off makes the link 404", gone.status() === 404);
    const anon = await browser.newContext(); const ap = await anon.newPage(); const bad = await ap.goto(`${APP}/p/doesnotexist0000000000`); check("unknown slug is a 404", bad.status() === 404); await anon.close();
    await g.getByRole("button", { name: "Done" }).click();

    // ---- 4. open in the builder, restore a version, and see it saved as a new version
    await g.goto(`${APP}/projects`); await g.waitForSelector("article");
    await g.locator("article").filter({ has: g.getByRole("heading", { name: "Budget Pro", exact: true }) }).getByRole("link", { name: "Open →" }).click();
    await g.waitForSelector("text=Saved to My Projects", { timeout: 15000 });
    check("opening a project shows it saved, with its history", true);
    await g.getByRole("button", { name: /History/ }).click();
    check("history has v1 and v2 from the account", (await g.locator("[aria-label='Version history'] li").count()) === 2);
    await g.locator("[aria-label='Version history'] li", { hasText: "Original idea" }).getByRole("button", { name: "Restore" }).click();
    check("restore reaches the account (v3)", !!(await until((x) => x.projects.find((p) => p.title === "Budget Pro")?.current_version === 3)));
    st = await api("/__state");
    check("restoring saved a NEW version on top (v3, history kept)", st.versions.filter((v) => st.projects.find((p) => p.title === "Budget Pro")?.id === v.project_id).length === 3);
    await shot(g, "projects-builder-saved");

    // ---- 5. conflict: another device saves first
    const bp = st.projects.find((p) => p.title === "Budget Pro");
    await api("/rest/v1/rpc/vp_save_version", { p_project: bp.id, p_base: 3, p_code: page("<p>from phone</p>", "Budget Buddy"), p_note: "Edited on my phone" });
    await g.getByRole("button", { name: /History/ }).click().catch(() => {});
    await g.keyboard.press("Escape");
    await mockGenerate(g);
    await g.locator("input[placeholder^='Ask for a change']").fill("make the heading red");
    await g.keyboard.press("Enter");
    await until((x) => x.projects.find((p) => p.title === "Budget Pro")?.current_version === 5, 20000);
    await g.waitForSelector("text=Saved to My Projects", { timeout: 15000 }).catch(() => {});
    check("conflict: the save chip ends on Saved (never stuck on Saving…)", (await g.locator("text=Saving…").count()) === 0 && (await g.locator("text=Saved to My Projects").count()) >= 1);
    st = await api("/__state");
    const v = st.versions.filter((x) => x.project_id === bp.id).sort((a, b) => a.version - b.version);
    check("conflict: the other device's version is kept and ours goes on top", v.length >= 5 && v.some((x) => x.note === "Edited on my phone") && v[v.length - 1].version === st.projects.find((p) => p.id === bp.id).current_version, `versions=${v.map((x) => x.version).join(",")}`);

    // ---- 5b. we lose the race more often than we retry: a clear error, the app stays, Retry then saves it
    await api("/__conflicts", { n: 3 });
    await g.locator("input[placeholder^='Ask for a change']").fill("make the heading blue");
    await g.keyboard.press("Enter");
    await g.waitForSelector("text=keeps changing on another device", { timeout: 20000 }).catch(() => {});
    check("repeated conflicts end in a clear error, not an endless Saving…", (await g.locator("text=keeps changing on another device").count()) >= 1 && (await g.locator("text=Saving…").count()) === 0);
    check("…and the app is still on screen", (await g.locator("iframe[title='Generated App Preview']").count()) === 1);
    await g.getByRole("button", { name: "Retry" }).click();
    await g.waitForSelector("text=Saved to My Projects", { timeout: 15000 });
    st = await api("/__state");
    const v2 = st.versions.filter((x) => x.project_id === bp.id).sort((a, b) => a.version - b.version);
    check("Retry puts ours on top of everyone else's versions", v2[v2.length - 1].note === "make the heading blue" && v2.filter((x) => x.note === "Edited on another device").length === 3, v2.map((x) => x.version + ":" + x.note).join(","));

    // ---- 6. failure then retry
    await g.goto(`${APP}/build`); await mockGenerate(g);
    await api("/__failnext");
    await buildApp(g, "a second app");
    await g.waitForSelector("text=Couldn't save", { timeout: 15000 });
    check("a failed save shows an error and keeps the app on screen", (await g.locator("iframe[title='Generated App Preview']").count()) === 1);
    await shot(g, "projects-save-error");
    await g.getByRole("button", { name: "Retry" }).click(); await g.waitForSelector("text=Saved to My Projects", { timeout: 15000 });
    check("retry saves it", (await api("/__state")).projects.some((p) => p.prompt === "a second app"));

    // ---- 7. personal curriculum resolves from the account copy
    // ---- 6b. the free plan limit in the account build: a 4th save is refused by the database, nothing is lost
    await g.goto(`${APP}/projects`); await g.waitForSelector("article");
    await g.locator("#idea").fill("a third new app"); await g.getByRole("button", { name: "Build my app" }).click();
    await g.waitForSelector("[data-testid=limit-dialog]", { timeout: 10000 });
    check("account: starting a 4th app from the home is stopped before generating", g.url().endsWith("/projects") && /shelf is full/.test(await g.getByTestId("limit-dialog").innerText()));
    await g.keyboard.press("Escape");
    await g.goto(`${APP}/build?idea=${encodeURIComponent("an app built at the limit")}`);
    await g.waitForSelector("text=Not saved: project limit reached", { timeout: 20000 });
    await g.waitForSelector("[data-testid=limit-dialog]");
    check("account: the 4th save is refused (project_limit) but the app stays on screen", (await g.locator("iframe[title='Generated App Preview']").count()) === 1 && (await api("/__state")).projects.filter((p) => !p.deleted_at).length === 3);
    check("account: dialog offers Replace and Download, and the account note is absent", (await g.getByTestId("limit-dialog").getByRole("button", { name: /^Replace / }).count()) === 3 && (await g.getByRole("button", { name: /Download my code/ }).count()) === 1 && (await g.getByTestId("limit-dialog").locator("text=live only in this browser").count()) === 0);
    await shot(g, "projects-limit-save");
    await g.getByRole("button", { name: "Replace Click Counter" }).click();
    await g.getByRole("button", { name: "Confirm: replace Click Counter" }).click();
    await g.waitForSelector("text=Saved to My Projects", { timeout: 15000 });
    st = await api("/__state");
    check("account: replacing frees a spot and the pending app is saved (still 3 live)", st.projects.filter((p) => !p.deleted_at).length === 3 && st.projects.some((p) => p.prompt === "an app built at the limit" && !p.deleted_at) && !!st.projects.find((p) => p.prompt === "a second app")?.deleted_at);
    await g.goto(`${APP}/learn/my-app`); await g.waitForSelector("text=Todo lessons", { timeout: 15000 });
    check("/learn/my-app lists the account's curriculum", await g.locator("text=Todo lessons").count() >= 1);
    // ---- 8. offline list from cache
    await g.goto(`${APP}/projects`); await g.waitForSelector("article");
    await g.route("**/rest/v1/projects**", (r) => r.abort());
    await g.evaluate(() => window.dispatchEvent(new Event("online")));
    await g.waitForSelector("[role=alert]", { timeout: 8000 });
    check("when the list can't load, the last list is shown with a message", (await g.locator("article").count()) >= 3);
    check("no page errors in the full build", errors.length === 0, errors.slice(0, 2).join(" | "));
    await ctx.close();
  } else {
    // demo regression: no accounts, no Supabase calls; projects stay in this browser (full walk-through: projects-home-demo-e2e.mjs)
    await api("/__reset");
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } }); ctx.setDefaultTimeout(12000); await ctx.addInitScript(() => { try { localStorage.setItem("vp-guides-off", "1"); } catch {} });
    const d = await ctx.newPage(); const errors = []; d.on("pageerror", (e) => errors.push(String(e)));
    await mockGenerate(d);
    await d.goto(`${APP}/projects`); await d.waitForSelector("text=No projects yet");
    check("demo home: no Sign in link", (await d.locator("a[href^='/login']").count()) === 0);
    check("demo home says projects stay on this device", (await d.locator("text=saved on this device only").count()) === 1);
    await d.goto(`${APP}/build`);
    await buildApp(d, "a click counter app");
    await d.waitForSelector("iframe[title='Generated App Preview']", { timeout: 15000 });
    check("demo build still works", true);
    check("demo shows 'Demo: stays on this device', no sign-in prompt", (await d.locator("text=Demo: stays on this device").count()) === 1 && (await d.locator("a[href^='/login']").count()) === 0);
    check("demo saves the project in this browser only", (await d.evaluate(() => JSON.parse(localStorage.getItem("vp-projects-v1") || "{}").projects?.length || 0)) === 1);
    await shot(d, "demo-builder-unchanged");
    const r = await d.goto(`${APP}/p/abcdefghijklmnopqrstuvwxyz012345`); check("/p/<slug> is a 404 in the demo", r.status() === 404);
    await d.goto(`${APP}/learn/my-app`); await d.waitForSelector("text=No personal curriculum yet"); check("/learn/my-app works from this browser", true);
    const calls = (await api("/__state")).calls.filter((c) => c.includes("/auth/") || c.includes("projects") || c.includes("vp_"));
    check("demo makes no auth or projects calls to Supabase", calls.length === 0, calls.slice(0, 3).join(","));
    check("no page errors in the demo", errors.length === 0, errors.slice(0, 2).join(" | "));
    await ctx.close();
  }
} catch (e) { failed++; results.push("ERROR " + (e?.stack || e)); }
finally { await browser.close(); mock.kill(); console.log(failed ? `\n${failed} FAILED` : "\nALL PASSED"); process.exit(failed ? 1 : 0); }
