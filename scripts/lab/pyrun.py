#!/usr/bin/env python3
"""Headless runner for Game Lab PYTHON games: runs the real shim (lib/play/labpy.ts) against a fake engine backend.
stdin: JSON {"shim": "<python shim source>", "games": [{"id","src","frames","script":[{frame,key,down}],"mouse":true}]}
stdout: JSON {id: {errors, logs, drawCalls, frameHashes, score, lives, over, won, sounds}}"""
import contextlib, io, json, random, sys

data = json.load(sys.stdin)
SHIM = data["shim"]
SPRITES = set(data.get("sprites", []))


def run_game(g):
    res = {"errors": [], "logs": [], "drawCalls": 0, "frameHashes": [], "score": 0, "lives": 0, "over": False, "won": False, "sounds": 0}
    st = {"h": 0, "crashed": False, "restarts": 0}
    held, pressed = {}, {}

    def sig(name, *a):
        res["drawCalls"] += 1
        s = name + json.dumps([round(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else x for x in a], default=str)
        for ch in s:
            st["h"] = (st["h"] * 31 + ord(ch)) & 0xFFFFFFFF

    class G:
        score = 0; lives = 0; best = 0; frame = 0; time = 0.0; background = "#0b1020"; hud = True; over = False; won = False
        def lose(self, msg=""):
            if not self.over: self.over = True; self.won = False
        def win(self, msg=""):
            if not self.over: self.over = True; self.won = True
        def restart(self): st["restarts"] += 1

    class M:
        x = 0; y = 0; down = False; pressed = False

    game, mouse = G(), M()
    hooks = {}

    class VP:
        pass
    vp = VP()
    vp.game, vp.mouse = game, mouse
    for n in ("clear", "rect", "circle", "line", "text", "emoji", "pixelsText"):
        vp.__dict__[n] = (lambda n: lambda *a: sig(n, *a))(n)
    def sprite(name, *a):
        if name not in SPRITES: raise Exception('There is no sprite called "%s"' % name)
        sig("sprite", name, *a)
    vp.sprite = sprite
    vp.keyDown = lambda k: bool(held.get(k))
    vp.keyPressed = lambda k: bool(pressed.get(k))
    vp.sound = lambda n: res.__setitem__("sounds", res["sounds"] + 1)
    vp.beep = lambda f, ms: res.__setitem__("sounds", res["sounds"] + 1)
    def fail(msg, line):
        st["crashed"] = True
        res["errors"].append({"message": msg, "line": line})
    vp.fail = fail
    vp.setHook = lambda name, fn: hooks.__setitem__(name, fn)

    random.seed(12345)
    ns = {"_vp": vp, "__name__": "shim"}
    exec(compile(SHIM, "<shim>", "exec"), ns)
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        ok = ns["_vp_load"](g["src"])
        if ok:
            ok = play(g, res, st, game, mouse, hooks, held, pressed, sig)
    res["logs"] = [x for x in buf.getvalue().split("\n") if x]
    res.update(score=game.score, lives=game.lives, over=game.over, won=game.won)
    return res


def play(g, res, st, game, mouse, hooks, held, pressed, sig):
    if True:
        if hooks.get("setup"): hooks["setup"]()
    script = g.get("script", [])
    for f in range(g.get("frames", 600)):
        if st["crashed"]: break
        for ev in script:
            if ev["frame"] == f:
                if ev["down"] and not held.get(ev["key"]): pressed[ev["key"]] = True
                held[ev["key"]] = ev["down"]
        if g.get("mouse", True) and f % 17 == 0:
            mouse.x, mouse.y = (f * 7) % 480, (f * 3) % 320
        game.frame += 1; game.time = game.frame / 60
        st["h"] = 0
        if not game.over and hooks.get("update"): hooks["update"]()
        if st["crashed"]: break
        sig("clear", game.background)
        if hooks.get("draw"): hooks["draw"]()
        if st["crashed"]: break
        res["frameHashes"].append(st["h"] - (1 << 32) if st["h"] >= 1 << 31 else st["h"])
        pressed.clear()
    return True

out = {}
for g in data["games"]:
    try:
        out[g["id"]] = run_game(g)
    except BaseException as e:
        out[g["id"]] = {"errors": [{"message": "HARNESS " + type(e).__name__ + ": " + str(e), "line": None}], "logs": [], "drawCalls": 0, "frameHashes": [], "score": 0, "lives": 0, "over": False, "won": False, "sounds": 0}
json.dump(out, sys.stdout)
