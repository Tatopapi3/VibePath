#!/usr/bin/env python3
"""Builds lib/play/labgames.json from scripts/lab/games/<id>/{meta.json, game.js, game.py}.
meta.json: kind ("canvas"|"text"), order, title, emoji, blurb, skills[], missions{python|javascript: [{text, level, check}]}
Run: python3 scripts/lab/build_games.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
GAMES = os.path.join(HERE, "games")
OUT = os.path.join(HERE, "..", "..", "lib", "play", "labgames.json")
LEVELS = {"beginner", "medium", "hard"}
CHECKS = {"score", "win", "survive", "lives", "manual"}
problems, out = [], []
for gid in sorted(os.listdir(GAMES)):
    d = os.path.join(GAMES, gid)
    if not os.path.isdir(d):
        continue
    meta = json.load(open(os.path.join(d, "meta.json")))
    code, missions = {}, {}
    for lang, fname in (("javascript", "game.js"), ("python", "game.py")):
        p = os.path.join(d, fname)
        if os.path.exists(p):
            code[lang] = open(p).read()
            ms = meta["missions"].get(lang, [])
            if len(ms) < 3:
                problems.append((gid, lang, "needs >= 3 missions"))
            for m in ms:
                if m["level"] not in LEVELS or m["check"]["kind"] not in CHECKS:
                    problems.append((gid, lang, "bad mission", m))
            missions[lang] = ms
    if meta["kind"] == "canvas" and set(code) != {"javascript", "python"}:
        problems.append((gid, "canvas games need game.js AND game.py"))
    out.append({"id": gid, "kind": meta["kind"], "order": meta.get("order", 99), "title": meta["title"], "emoji": meta["emoji"],
                "blurb": meta["blurb"], "skills": meta.get("skills", []), "missions": missions, "code": code})
if problems:
    for p in problems:
        print("PROBLEM", p)
    sys.exit(1)
out.sort(key=lambda g: (g["order"], g["id"]))
json.dump(out, open(OUT, "w"), indent=1, ensure_ascii=False)
open(OUT, "a").write("\n")
print("ok:", [g["id"] for g in out])
