import { beforeAll, describe, expect, it } from "vitest";

// These hit the real route handlers but only on paths that reject before any
// Anthropic call, so no key, network or cost is involved.
beforeAll(() => {
  process.env.ANTHROPIC_API_KEY = "sk-ant-test-not-real";
});

const post = (body: string, ip: string) =>
  new Request("http://localhost/api", { method: "POST", body, headers: { "x-forwarded-for": ip } });

describe("/api/generate validation", () => {
  it("rejects invalid JSON with 400, not a 500", async () => {
    const { POST } = await import("@/app/api/generate/route");
    const res = await POST(post("{oops", "10.0.0.1"));
    expect(res.status).toBe(400);
  });
  it("rejects empty and non-string prompts", async () => {
    const { POST } = await import("@/app/api/generate/route");
    expect((await POST(post('{"prompt":"   "}', "10.0.0.2"))).status).toBe(400);
    expect((await POST(post('{"prompt":42}', "10.0.0.3"))).status).toBe(400);
  });
  it("rejects oversized prompts with 413", async () => {
    const { POST } = await import("@/app/api/generate/route");
    const res = await POST(post(JSON.stringify({ prompt: "x".repeat(8001) }), "10.0.0.4"));
    expect(res.status).toBe(413);
  });
  it("rate limits a single IP with 429 and Retry-After", async () => {
    const { POST } = await import("@/app/api/generate/route");
    let last: Response | undefined;
    for (let i = 0; i < 7; i++) last = await POST(post("{oops", "10.9.9.9"));
    expect(last!.status).toBe(429);
    expect(Number(last!.headers.get("Retry-After"))).toBeGreaterThan(0);
  });
});

describe("/api/explain validation", () => {
  it("rejects a missing code field instead of crashing", async () => {
    const { POST } = await import("@/app/api/explain/route");
    expect((await POST(post('{"prompt":"a todo app"}', "10.1.0.1"))).status).toBe(400);
    expect((await POST(post("nope", "10.1.0.2"))).status).toBe(400);
  });
});

describe("/api/tutor validation", () => {
  it("requires the last message to come from the user", async () => {
    const { POST } = await import("@/app/api/tutor/route");
    const body = JSON.stringify({ messages: [{ role: "assistant", content: "hi" }] });
    expect((await POST(post(body, "10.2.0.1"))).status).toBe(400);
    expect((await POST(post("nope", "10.2.0.2"))).status).toBe(400);
  });
});
