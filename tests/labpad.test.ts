import { describe, expect, it } from "vitest";
import { PAD_BUTTONS, createPadState, dpadKeys } from "@/lib/play/labpad";
import { LAB_KEYS } from "@/lib/play/labapi";

describe("touch pad: d-pad hit testing", () => {
  const at = (x: number, y: number) => dpadKeys(x, y, 100, 100);

  it("maps the four directions and the dead centre", () => {
    expect(at(5, 50)).toEqual(["left"]);
    expect(at(95, 50)).toEqual(["right"]);
    expect(at(50, 5)).toEqual(["up"]);
    expect(at(50, 95)).toEqual(["down"]);
    expect(at(50, 50)).toEqual([]);
    expect(at(60, 40)).toEqual([]);
  });

  it("corners press two keys so diagonals work, and degenerate sizes press nothing", () => {
    expect(at(10, 10)).toEqual(["left", "up"]);
    expect(at(90, 90)).toEqual(["right", "down"]);
    expect(dpadKeys(10, 10, 0, 0)).toEqual([]);
  });

  it("the action buttons are the documented game keys", () => {
    expect(PAD_BUTTONS.map((b) => b.key)).toEqual(["space", "enter"]);
    for (const b of PAD_BUTTONS) expect(LAB_KEYS as readonly string[]).toContain(b.key);
  });
});

describe("touch pad: several fingers", () => {
  it("sends down on the first press and up on release", () => {
    const p = createPadState();
    expect(p.set(1, ["left"])).toEqual([{ kind: "key", key: "left", down: true }]);
    expect(p.held()).toEqual(["left"]);
    expect(p.release(1)).toEqual([{ kind: "key", key: "left", down: false }]);
    expect(p.held()).toEqual([]);
  });

  it("holding left with one thumb while tapping A with the other keeps both keys correct", () => {
    const p = createPadState();
    p.set(1, ["left"]);
    expect(p.set(2, ["space"])).toEqual([{ kind: "key", key: "space", down: true }]);
    expect(p.release(2)).toEqual([{ kind: "key", key: "space", down: false }]);
    expect(p.held()).toEqual(["left"]);
    expect(p.set(3, ["space"])).toEqual([{ kind: "key", key: "space", down: true }]); // tap again
  });

  it("a thumb sliding across the d-pad only changes the keys that changed", () => {
    const p = createPadState();
    p.set(1, ["left"]);
    expect(p.set(1, ["left", "up"])).toEqual([{ kind: "key", key: "up", down: true }]);
    expect(p.set(1, ["right"])).toEqual([
      { kind: "key", key: "right", down: true },
      { kind: "key", key: "left", down: false },
      { kind: "key", key: "up", down: false },
    ]);
  });

  it("a key shared by two fingers stays down until the last one lets go", () => {
    const p = createPadState();
    expect(p.set(1, ["space"])).toHaveLength(1);
    expect(p.set(2, ["space"])).toEqual([]); // already down
    expect(p.release(1)).toEqual([]);
    expect(p.held()).toEqual(["space"]);
    expect(p.release(2)).toEqual([{ kind: "key", key: "space", down: false }]);
  });

  it("releaseAll (focus lost, pad hidden) frees every key; releasing an unknown finger is a no-op", () => {
    const p = createPadState();
    p.set(1, ["left", "up"]);
    p.set(2, ["space"]);
    const evs = p.releaseAll();
    expect(evs.map((e) => e.key).sort()).toEqual(["left", "space", "up"]);
    expect(evs.every((e) => !e.down)).toBe(true);
    expect(p.held()).toEqual([]);
    expect(p.release(99)).toEqual([]);
    expect(p.releaseAll()).toEqual([]);
  });
});
