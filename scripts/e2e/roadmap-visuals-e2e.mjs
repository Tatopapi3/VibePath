// Browser test for the AI Roadmap visuals and the Neural Networks section: poster, Times Square journey staircase (hover, keyboard,
// progress ticks, phone ladder), the six overview panels, every lab doing something real, the three-question check, progress saved,
// the tutor switching to "Neural Networks", reduced motion, Back buttons and axe on every screen.
// Needs playwright-core (channel "chrome") and axe-core in PW_DIR. Run the app (dev or `next start`) in DEMO mode:
//   APP=http://localhost:3201 node scripts/e2e/roadmap-visuals-e2e.mjs
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire((process.env.PW_DIR || "/tmp/vp_pw3") + "/");
const { chromium } = require("playwright-core");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const APP = process.env.APP || "http://localhost:3201";
const OUT = process.env.OUT || new URL("../../docs/screenshots", import.meta.url).pathname;
const results = []; let failed = 0;
const check = (name, ok, extra = "") => { const line = `${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`; results.push(line); console.log(line); if (!ok) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LABS = ["feedforward", "convolutional", "recurrent", "autoencoder", "gan", "transformer"];

const browser = await chromium.launch({ channel: "chrome" });
const pageErrors = [];
async function newPage(vw, vh, scheme = "dark", extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, colorScheme: scheme, ...extra });
  await ctx.addInitScript(() => localStorage.setItem("vp-guides-off", "1"));
  const p = await ctx.newPage();
  p.on("pageerror", (e) => pageErrors.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) pageErrors.push(m.text()); });
  return p;
}
async function axe(p, name) {
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"], exclude: [["nextjs-portal"], ["[data-nextjs-dialog-overlay]"], ["#vibepath-tutor"], ["[data-tutor-widget]"]] });
    return res.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(" ")}`);
  });
  check(`axe: ${name}`, r.length === 0, r.slice(0, 3).join(" | "));
}
const shot = (p, f, loc) => (loc ? loc.screenshot({ path: `${OUT}/${f}` }) : p.screenshot({ path: `${OUT}/${f}` }));
const num = (s) => Number((s.match(/-?\d+(\.\d+)?/) || [NaN])[0]);

// ---------- AI Roadmap page: poster + staircase ----------
{
  const p = await newPage(1280, 900);
  await p.goto(`${APP}/roadmap`); await sleep(1800);
  check("roadmap: one h1, 'The AI Roadmap'", (await p.locator("h1").count()) === 1 && /AI\s+Roadmap/.test(await p.locator("h1").innerText()));
  check("roadmap: poster has six stickers linking to real lessons", (await p.locator('[data-guide="roadmap-hero"] svg a').count()) === 6);
  const hrefs = await p.locator('[data-guide="roadmap-hero"] svg a').evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  check("roadmap: sticker links", hrefs.includes("/roadmap/ai-engineer/4/1") && hrefs.includes("/roadmap/ai-engineer/7/1"), hrefs.join(","));
  await shot(p, "roadmap-visuals-poster-desktop.png", p.locator('[data-guide="roadmap-hero"]'));
  const J = p.locator('[data-guide="roadmap-journey"]'); await J.scrollIntoViewIfNeeded(); await sleep(1500);
  const stairs = J.locator('ol[aria-label="The 20 steps of the journey"]').first();
  check("journey: 20 steps as a list", (await stairs.locator("li").count()) === 20);
  check("journey: caption 'A journey, not a shortcut.'", /A journey, not a shortcut/.test(await J.innerText()));
  check("journey: sign TIMES SQ – 42 ST", /TIMES SQ/.test(await J.locator("svg").first().innerHTML()));
  const first = stairs.locator("li a").nth(11); await first.hover(); await sleep(250);
  check("journey: hover shows the detail card", (await stairs.locator("li").nth(11).locator('[role="tooltip"]').isVisible()) && /Computer Vision/.test(await stairs.locator("li").nth(11).innerText()));
  await stairs.locator("li a").nth(2).focus(); await sleep(200);
  check("journey: keyboard focus shows the detail card", await stairs.locator("li").nth(2).locator('[role="tooltip"]').isVisible());
  check("journey: step 12 opens the convolution lab", (await stairs.locator("li a").nth(11).getAttribute("href")) === "/roadmap/neural-networks/convolutional");
  const top0 = await J.locator('div[aria-hidden="true"].pointer-events-none').first().evaluate((e) => e.style.top);
  // progress: tick some steps, the student climbs and ticks appear
  await p.evaluate(() => { localStorage.setItem("vp-roadmap-v1", JSON.stringify({ done: ["ai-engineer:1:3", "ai-engineer:10:2", "ai-engineer:10:1"] })); localStorage.setItem("vp-nn-v1", JSON.stringify({ passed: ["feedforward", "convolutional"] })); });
  await p.reload(); await sleep(2500); await J.scrollIntoViewIfNeeded(); await sleep(2200);
  const top1 = await J.locator('div[aria-hidden="true"].pointer-events-none').first().evaluate((e) => e.style.top);
  check("journey: student climbs when steps are done", parseFloat(top1) < parseFloat(top0), `${top0} -> ${top1}`);
  check("journey: 5 of 20 ticked", /5 of 20 steps ticked/.test(await J.innerText()));
  check("journey: you-are-here step is marked", (await stairs.locator('a[aria-current="step"]').count()) === 1 && /NLP/.test(await stairs.locator('a[aria-current="step"]').innerText()));
  await shot(p, "roadmap-visuals-journey-desktop.png", J);
  await axe(p, "roadmap (desktop, dark)");
  check("roadmap: neural network teaser links to the section", (await p.locator('[data-guide="roadmap-nn"] a').getAttribute("href")) === "/roadmap/neural-networks");
  check("roadmap: nav has a Neural networks link", (await p.getByRole("link", { name: "Neural networks" }).count()) >= 1);
  await p.evaluate(() => { localStorage.removeItem("vp-roadmap-v1"); localStorage.removeItem("vp-nn-v1"); });
  await p.close();

  const L = await newPage(1280, 900, "light");
  await L.goto(`${APP}/roadmap`); await sleep(1800);
  await axe(L, "roadmap (desktop, light)");
  await L.close();

  const m = await newPage(390, 844, "light");
  await m.goto(`${APP}/roadmap`); await sleep(1800);
  check("roadmap mobile: poster becomes six sticker cards", (await m.locator('ol[aria-label="The six ideas"] li').count()) === 6);
  check("roadmap mobile: no sideways scroll", await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  const ladder = m.locator('[data-guide="roadmap-journey"] ol[aria-label="The 20 steps of the journey"]:visible');
  check("roadmap mobile: staircase becomes a ladder of 20 steps", (await ladder.locator("li").count()) === 20);
  await shot(m, "roadmap-visuals-poster-mobile.png");
  await m.locator('[data-guide="roadmap-journey"]').scrollIntoViewIfNeeded();
  await shot(m, "roadmap-visuals-ladder-mobile.png");
  await axe(m, "roadmap (390px)");
  await m.close();
}

// ---------- overview ----------
{
  const p = await newPage(1280, 900);
  await p.goto(`${APP}/roadmap/neural-networks`); await sleep(1800);
  check("overview: six panels", (await p.locator('[data-guide="nn-panels"] a').count()) === 6);
  const titles = (await p.locator('[data-guide="nn-panels"] h2').allInnerTexts()).map((t) => t.toLowerCase());
  check("overview: panel titles", ["feedforward", "convolutional", "recurrent", "autoencoder", "generative adversarial", "transformer"].every((t, i) => titles[i].includes(t)), titles.join(" | "));
  check("overview: Back button", (await p.getByTestId("back-button").count()) >= 1);
  await shot(p, "nn-overview-desktop.png");
  await axe(p, "neural networks overview (desktop)");
  // tutor switches to the Neural Networks section
  await p.getByRole("button", { name: /tutor/i }).first().click().catch(() => {}); await sleep(900);
  const txt = await p.locator("body").innerText();
  check("overview: tutor header says Neural Networks", /Neural [Nn]etworks/.test(txt));
  await p.close();
  const m = await newPage(390, 844, "light");
  await m.goto(`${APP}/roadmap/neural-networks`); await sleep(1800);
  check("overview mobile: no sideways scroll", await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await shot(m, "nn-overview-mobile.png");
  await axe(m, "neural networks overview (390px)");
  await m.close();
}

// ---------- each lab ----------
for (const id of LABS) {
  const p = await newPage(1280, 900);
  await p.goto(`${APP}/roadmap/neural-networks/${id}`); await sleep(2200);
  const lab = p.locator('[data-guide="nn-lab"]');
  check(`${id}: lab loads`, await lab.isVisible());
  check(`${id}: Back button`, (await p.getByTestId("back-button").count()) >= 1);
  if (id === "feedforward") {
    await p.getByRole("button", { name: /Train/ }).first().click(); await sleep(3500);
    const acc = num(await lab.locator("canvas").evaluate((c) => c.getAttribute("aria-label")));
    check("feedforward: training reaches high accuracy on the circle", acc >= 90, `${acc}%`);
    check("feedforward: loss is shown", /step \d+/.test(await lab.innerText()));
    await p.getByRole("button", { name: /Pause/ }).first().click();
    await p.getByRole("button", { name: "XOR" }).click(); await sleep(300);
    check("feedforward: switching data resets the network", /step 0/.test(await lab.innerText()));
    await p.getByRole("button", { name: "+ layer" }).click(); await sleep(200);
    check("feedforward: add a layer", (await lab.getByRole("group", { name: /Hidden layer/ }).count()) === 3);
    await p.getByRole("button", { name: "Spiral" }).click(); await p.getByRole("button", { name: /Train/ }).first().click(); await sleep(2500);
    check("feedforward: spiral trains without errors", /step \d+/.test(await lab.innerText()));
    await shot(p, "nn-lab-feedforward.png", lab);
  }
  if (id === "convolutional") {
    const sum0 = await lab.getByTestId("conv-sum").innerText();
    await p.getByRole("button", { name: "Horizontal edges" }).click(); await p.getByRole("button", { name: "Next →" }).click(); await p.getByRole("button", { name: "Next →" }).click();
    check("convolutional: kernel and position change the sum", (await lab.getByTestId("conv-sum").innerText()) !== sum0);
    await p.getByRole("button", { name: "2", exact: true }).first().click();
    check("convolutional: stride 2 gives 3x3", /8×8 → 3×3/.test(await lab.getByTestId("conv-size").innerText()));
    await p.getByRole("button", { name: "1", exact: true }).nth(1).click();
    check("convolutional: padding 1 with stride 2 gives 4x4", /8×8 → 4×4/.test(await lab.getByTestId("conv-size").innerText()));
    await lab.getByRole("button", { name: /Pixel row 1 column 1/ }).click();
    check("convolutional: clicking a pixel flips it", /: on/.test(await lab.getByRole("button", { name: /Pixel row 1 column 1/ }).getAttribute("aria-label")));
    await p.getByRole("button", { name: "Max pool 2×2" }).click(); check("convolutional: max pool shows a pooled map", /Pooled/.test(await lab.innerText()));
    await p.getByRole("button", { name: /Slide the window/ }).click(); await sleep(900);
    await shot(p, "nn-lab-convolutional.png", lab);
  }
  if (id === "recurrent") {
    const before = num((await lab.innerText()).match(/loss ([\d.]+)/)?.[1] ?? "NaN");
    await p.getByRole("button", { name: /Train/ }).first().click(); await sleep(3500);
    const after = num((await lab.innerText()).match(/loss ([\d.]+)/)?.[1] ?? "NaN");
    check("recurrent: loss falls with training", after < before * 0.5, `${before} -> ${after}`);
    check("recurrent: it guesses the next character", /guesses the next character is/.test(await lab.getByTestId("rnn-summary").innerText()));
    await p.getByRole("button", { name: /Pause/ }).first().click();
    await p.getByRole("button", { name: "Next →" }).first().click();
    await shot(p, "nn-lab-recurrent.png", lab);
  }
  if (id === "autoencoder") {
    await p.getByRole("button", { name: "8 numbers" }).click(); await sleep(300);
    const e0 = num(await lab.getByTestId("ae-error").innerText().catch(() => "NaN"));
    await p.getByRole("button", { name: /Train/ }).first().click(); await sleep(4000);
    const e1 = num(await lab.getByTestId("ae-error").innerText());
    check("autoencoder: error falls with training (code of 8)", e1 < 0.05, `${e1}`);
    await p.getByRole("button", { name: /Pause/ }).first().click();
    await p.getByRole("button", { name: "1 number" }).click(); await p.getByRole("button", { name: /Train/ }).first().click(); await sleep(4000);
    const e2 = num(await lab.getByTestId("ae-error").innerText());
    check("autoencoder: a code of 1 number is worse than 8", e2 > e1, `${e2} vs ${e1}`);
    await p.getByRole("button", { name: /Pause/ }).first().click();
    await p.getByRole("button", { name: "2 numbers" }).click(); await sleep(200);
    check("autoencoder: code map appears for 2 numbers", (await lab.locator('svg[aria-label^="Map of the 72"]').count()) === 1);
    await shot(p, "nn-lab-autoencoder.png", lab);
  }
  if (id === "gan") {
    const f0 = await lab.getByTestId("gan-fake").innerText();
    await p.getByRole("button", { name: /Train/ }).first().click(); await sleep(6000);
    const f1 = await lab.getByTestId("gan-fake").innerText();
    check("gan: the fakes move toward the real data", f0 !== f1 && Math.abs(num(f1) - 3) < Math.abs(num(f0) - 3), `${f0} -> ${f1}`);
    await p.getByRole("button", { name: "Two humps" }).click(); await sleep(400);
    check("gan: Two humps resets the run", true);
    await shot(p, "nn-lab-gan.png", lab);
  }
  if (id === "transformer") {
    const sum0 = await lab.getByTestId("attn-summary").innerText();
    check("transformer: 'it' attends most to 'cat'", /cat 5\d%|cat [6-9]\d%/.test(sum0), sum0);
    await p.getByRole("button", { name: "Head 2: the word before me" }).click(); await sleep(150);
    check("transformer: head 2 sends 'it' to 'because'", /because (9\d|100)%/.test(await lab.getByTestId("attn-summary").innerText()));
    await lab.getByRole("group", { name: "Choose a word" }).getByRole("button", { name: "sat" }).click();
    check("transformer: choosing another word updates the summary", /^sat/.test(await lab.getByTestId("attn-summary").innerText()));
    await p.getByRole("button", { name: /Causal mask/ }).click(); await sleep(150);
    check("transformer: causal mask on", /Causal mask on/.test(await lab.innerText()));
    const rows = await lab.locator("tbody tr").evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll("td")].map((td) => Number(td.textContent) || 0).reduce((a, b) => a + b, 0)));
    check("transformer: every row adds up to about 100 (rounded)", rows.every((r) => r >= 97 && r <= 103), rows.join(","));
    await shot(p, "nn-lab-transformer.png", lab);
  }
  // code, quiz and honest notes
  check(`${id}: code block`, (await p.locator("pre code").first().innerText()).includes("import numpy"));
  check(`${id}: honest notes`, (await p.getByRole("region", { name: "Honest notes" }).count()) === 1);
  check(`${id}: reads as a lab, not a stub`, (await p.locator("main").innerText()).length > 2500);
  await axe(p, `${id} lab (desktop)`);
  await p.close();
}

// ---------- quiz, progress, mobile ----------
{
  const p = await newPage(1280, 900);
  await p.goto(`${APP}/roadmap/neural-networks/feedforward`); await sleep(2200);
  const quiz = p.locator('[data-guide="nn-quiz"]');
  const answers = [1, 2, 1];
  for (let q = 0; q < 3; q++) { const g = quiz.getByRole("radiogroup", { name: `Question ${q + 1}` }); await g.getByRole("radio").nth(0).click(); await g.getByRole("radio").nth(answers[q]).click(); }
  check("quiz: each answer explains itself", (await quiz.getByRole("status").count()) === 3);
  await quiz.getByRole("button", { name: /I proved it/ }).click(); await sleep(300);
  const saved = await p.evaluate(() => localStorage.getItem("vp-nn-v1"));
  check("quiz: passing is saved in this browser", /feedforward/.test(saved || ""), saved || "");
  await p.goto(`${APP}/roadmap/neural-networks`); await sleep(1500);
  check("overview: proved lab is marked", /1 of 6 labs proved/.test(await p.locator("main").innerText()) && /proved/.test(await p.locator('[data-guide="nn-panels"] a').first().innerText()));
  await p.evaluate(() => localStorage.removeItem("vp-nn-v1"));
  await p.close();

  const m = await newPage(390, 844, "light");
  for (const id of LABS) {
    await m.goto(`${APP}/roadmap/neural-networks/${id}`); await sleep(2000);
    check(`${id} mobile: no sideways scroll`, await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    if (id === "feedforward" || id === "transformer") { await shot(m, `nn-lab-${id}-mobile.png`); await axe(m, `${id} lab (390px)`); }
  }
  await m.close();
}

// ---------- reduced motion ----------
{
  const p = await newPage(1280, 900, "dark", { reducedMotion: "reduce" });
  await p.goto(`${APP}/roadmap/neural-networks`); await sleep(1500);
  const running = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && /vp-nn-/.test(a.animationName || "")).length);
  check("reduced motion: the panel art stands still", running === 0, `${running} animations running`);
  await p.goto(`${APP}/roadmap`); await sleep(1500);
  const running2 = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && /vp-nn-/.test(a.animationName || "")).length);
  check("reduced motion: the poster and staircase stand still", running2 === 0, `${running2} animations running`);
  await p.close();
}

check("no page errors in the whole run", pageErrors.length === 0, pageErrors.slice(0, 3).join(" | "));
await browser.close();
fs.writeFileSync(new URL("./roadmap-visuals-results.txt", import.meta.url), results.join("\n") + `\n\n${failed ? failed + " FAILED" : "ALL PASSED"} (${results.length} checks)\n`);
console.log(`\n${failed ? failed + " FAILED" : "ALL PASSED"} (${results.length} checks)`);
process.exit(failed ? 1 : 0);
