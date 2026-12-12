import { describe, expect, it } from "vitest";
import { clientIp, rateLimit, readJsonObject } from "@/lib/apiGuard";

describe("rateLimit", () => {
  it("allows up to the limit, then blocks with a retry hint", () => {
    const key = "t1";
    for (let i = 0; i < 3; i++) expect(rateLimit(key, 3, 60_000, 1000).ok).toBe(true);
    const blocked = rateLimit(key, 3, 60_000, 1000);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.retryAfterSec).toBe(60);
  });

  it("starts a fresh window after it expires", () => {
    const key = "t2";
    rateLimit(key, 1, 1000, 0);
    expect(rateLimit(key, 1, 1000, 500).ok).toBe(false);
    expect(rateLimit(key, 1, 1000, 1500).ok).toBe(true);
  });

  it("counts each key separately", () => {
    rateLimit("a", 1, 60_000, 0);
    expect(rateLimit("a", 1, 60_000, 1).ok).toBe(false);
    expect(rateLimit("b", 1, 60_000, 1).ok).toBe(true);
  });
});

describe("clientIp", () => {
  it("uses the first x-forwarded-for entry", () => {
    const req = new Request("http://x", { headers: { "x-forwarded-for": "1.2.3.4, 9.9.9.9" } });
    expect(clientIp(req)).toBe("1.2.3.4");
  });
  it("falls back to x-real-ip, then unknown", () => {
    expect(clientIp(new Request("http://x", { headers: { "x-real-ip": "5.6.7.8" } }))).toBe("5.6.7.8");
    expect(clientIp(new Request("http://x"))).toBe("unknown");
  });
});

describe("readJsonObject", () => {
  const post = (body: string) => new Request("http://x", { method: "POST", body });
  it("returns plain objects", async () => {
    expect(await readJsonObject(post('{"a":1}'))).toEqual({ a: 1 });
  });
  it("returns null for invalid JSON, arrays and primitives", async () => {
    expect(await readJsonObject(post("not json"))).toBeNull();
    expect(await readJsonObject(post("[1]"))).toBeNull();
    expect(await readJsonObject(post("null"))).toBeNull();
    expect(await readJsonObject(post('"str"'))).toBeNull();
  });
});
