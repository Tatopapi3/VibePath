#!/usr/bin/env python3
"""Rebuilds lib/play/chests.json: applies every content module, verifies by running everything, then writes.
Run:  python3 scripts/quest/build_chests.py   (modules that don't exist yet are skipped)"""
import importlib, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import chests_lib as lib

chests = lib.load()
for name in ("chests_beginner", "chests_medium_hard", "chests_quizzes", "chests_meta"):
    try:
        mod = importlib.import_module(name)
    except ModuleNotFoundError as e:
        if e.name != name:
            raise
        print("skip", name)
        continue
    mod.apply(chests)
    print("applied", name)

problems = lib.verify(chests)
if problems:
    for p in problems:
        print("PROBLEM", p)
    sys.exit(1)
lib.save(chests)
print("ok:", len(chests), "chests")
