/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from "vitest";
import vm from "node:vm";
import { PREVIEW_STORAGE_SHIM } from "@/lib/previewShim";

// Runs the real shim inside a stubbed browser and fires errors at it.
function boot(bodyText = "") {
  const handlers: Record<string, ((e: any) => void)[]> = {};
  const posted: any[] = [];
  const appended: any[] = [];
  const el = () => ({ style: {}, set textContent(v: string) { (this as any)._t = v; }, get textContent() { return (this as any)._t; } });
  const win: any = {
    addEventListener: (t: string, f: (e: any) => void) => (handlers[t] ??= []).push(f),
    parent: { postMessage: (m: any, o: string) => posted.push([m, o]) },
    localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null }, indexedDB: { open: () => ({}) },
  };
  const doc: any = {
    body: { innerText: bodyText }, cookie: "", getElementById: () => null, createElement: el,
    documentElement: { appendChild: (x: any) => appended.push(x) },
  };
  win.document = doc;
  const src = PREVIEW_STORAGE_SHIM.replace(/^<script>/, "").replace(/<\/script>$/, "");
  vm.runInNewContext(src, { window: win, document: doc, setTimeout, Object, String, JSON });
  return { fire: (t: string, e: any) => handlers[t]?.forEach((f) => f(e)), posted, appended };
}

describe("preview error reporting", () => {
  it("tells the parent about a runtime error, even in an app that already rendered", () => {
    const b = boot("Hello, my app is on screen");
    b.fire("error", { error: new Error("x is not defined"), message: "Uncaught ReferenceError: x is not defined" });
    expect(b.posted).toHaveLength(1);
    expect(b.posted[0][0]).toEqual({ __vp: "preview-error", message: "x is not defined" });
    expect(b.appended).toHaveLength(0); // the app is working, so no fatal overlay
  });
  it("still shows the fatal overlay when nothing rendered", () => {
    const b = boot("");
    b.fire("error", { error: new Error("boom"), message: "boom" });
    expect(b.appended).toHaveLength(1);
    expect(b.posted).toHaveLength(1);
  });
  it("reports unhandled promise rejections", () => {
    const b = boot("on screen");
    b.fire("unhandledrejection", { reason: new Error("fetch failed") });
    expect(b.posted[0][0].message).toBe("Unhandled promise rejection: fetch failed");
  });
  it("de-duplicates repeats and stops after five different errors", () => {
    const b = boot("on screen");
    for (let i = 0; i < 20; i++) b.fire("error", { message: "same error" });
    expect(b.posted).toHaveLength(1);
    for (let i = 0; i < 20; i++) b.fire("error", { message: `error ${i}` });
    expect(b.posted).toHaveLength(5);
  });
  it("caps very long messages", () => {
    const b = boot("on screen");
    b.fire("error", { message: "e".repeat(5000) });
    expect(b.posted[0][0].message.length).toBeLessThanOrEqual(700);
  });
});
