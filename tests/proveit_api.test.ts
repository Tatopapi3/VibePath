import { beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.fn();
vi.mock("@anthropic-ai/sdk", () => ({ default: class { messages = { create }; } }));

const mc = (q: string) => ({ question: q, options: ["a", "b", "c", "d"], correct: 1, explanation: "because" });
const code = { description: "Add", instructions: "add two numbers", starterCode: "def add(a, b):\n    pass", reference: "def add(a, b):\n    return a + b", inputs: ["1, 2", "3, 4", "0, 0"], hints: ["use +"] };
const body = (over: Record<string, unknown> = {}) => ({ lessonId: "L1", hash: "h1", title: "Adding", unitTitle: "Maths", language: "python", content: "x".repeat(80), ...over });
const post = (b: unknown, ip = "1.1.1.1") => new Request("http://x/api/prove-it", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(b) });

async function route() { vi.resetModules(); return (await import("@/app/api/prove-it/route")).POST; }

describe("POST /api/prove-it", () => {
  beforeEach(() => { create.mockReset(); process.env.ANTHROPIC_API_KEY = "test-key"; });

  it("answers 503 with no key, so the client falls back to the unit's own questions", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const res = await (await route())(post(body()));
    expect(res.status).toBe(503);
  });
  it("validates the input", async () => {
    const POST = await route();
    expect((await POST(post(body({ lessonId: "" })))).status).toBe(400);
    expect((await POST(post(body({ content: "short" })))).status).toBe(400);
    expect((await POST(post(body({ language: "cobol" })))).status).toBe(400);
    expect((await POST(post("not an object"))).status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });
  it("returns only the questions that pass validation, and caches by lesson and hash", async () => {
    create.mockResolvedValue({ content: [{ type: "tool_use", input: { mc: [mc("1"), mc("2"), mc("3"), { question: "bad" }], code: [code, { junk: 1 }] } }] });
    const POST = await route();
    const res = await POST(post(body()));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.mc).toHaveLength(3);
    expect(data.code).toHaveLength(1);
    await POST(post(body()));
    expect(create).toHaveBeenCalledTimes(1);
    await POST(post(body({ hash: "h2" })));
    expect(create).toHaveBeenCalledTimes(2);
  });
  it("asks for the tool and never sends coding items for a language with no sandbox", async () => {
    create.mockResolvedValue({ content: [{ type: "tool_use", input: { mc: [mc("1"), mc("2"), mc("3"), mc("4")], code: [code] } }] });
    const data = await (await (await route())(post(body({ language: "css", lessonId: "L2" })))).json();
    expect(data.code).toEqual([]);
    expect(create.mock.calls[0][0].tool_choice).toEqual({ type: "tool", name: "submit_prove_it" });
  });
  it("answers 502 when the model fails or returns nothing usable", async () => {
    const POST = await route();
    create.mockRejectedValueOnce(new Error("down"));
    expect((await POST(post(body({ lessonId: "L3" })))).status).toBe(502);
    create.mockResolvedValueOnce({ content: [{ type: "tool_use", input: { mc: [mc("1")] } }] });
    expect((await POST(post(body({ lessonId: "L4" })))).status).toBe(502);
    create.mockResolvedValueOnce({ content: [{ type: "text", text: "sorry" }] });
    expect((await POST(post(body({ lessonId: "L5" })))).status).toBe(502);
  });
  it("rate limits one client", async () => {
    create.mockResolvedValue({ content: [{ type: "tool_use", input: { mc: [mc("1"), mc("2"), mc("3")], code: [] } }] });
    const POST = await route();
    let last = 200;
    for (let i = 0; i < 16; i++) last = (await POST(post(body({ lessonId: `R${i}` }), "9.9.9.9"))).status;
    expect(last).toBe(429);
  });
});
