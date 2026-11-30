#!/usr/bin/env python3
"""Forges the AI opponents for the ladder with Claude and writes js/roster.js.

Run from the game folder:  python3 tools/forge_roster.py            (all fighters)
                           python3 tools/forge_roster.py wolf bee   (only these, keeps the others)
"""
import concurrent.futures as cf
import importlib.util
import json
import os
import sys
import tempfile
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location("server", os.path.join(ROOT, "server.py"))
server = importlib.util.module_from_spec(spec)
spec.loader.exec_module(server)

# Ladder order: easiest first, the final boss last.
ROSTER = [
    ("slime", "a wobbly green slime blob with a goofy grin that bounces and body-slams (blob body type, no weapon)"),
    ("bee", "a grumpy bumblebee fighter with a big stinger (flyer body type, can fly, stings and dive-bombs, not ranged)"),
    ("wolf", "a scrappy grey wolf with sharp claws and teeth (quadruped, bites, pounces and lunges, not ranged)"),
    ("swordfighter", "a cocky young sword fighter with a long sword and leather armour (biped, slashes and thrusts, not ranged)"),
    ("archer", "a green-hooded forest outlaw archer with a longbow and feathered cap, a heroic thief who robs the rich (biped, ranged: shoots arrows, kicks up close)"),
    ("pirate", "a swaggering pirate captain with a cutlass, a flintlock pistol, a tricorn hat and an eye patch (biped, ranged pistol shots and cutlass slashes)"),
    ("ninja", "a fast masked ninja in dark blue with a short blade and throwing stars (biped, ranged throwing stars, quick slashes and kicks, tricky)"),
    ("wizard", "an old wizard with a long beard, starry robe and glowing staff (biped, ranged magic bolts, casts spells)"),
    ("robot", "a big chunky battle robot with a blaster arm and rocket boots (biped, ranged laser blasts, heavy punches)"),
    ("bear", "a huge angry brown bear with massive claws (quadruped, swipes, bites and stomps, very strong, not ranged)"),
    ("elephant", "an enormous armoured war elephant with tusks and a long trunk (quadruped, trunk whips, charges and earthquake stomps, very heavy)"),
    ("dragon", "the final boss: a fearsome red dragon with big wings, horns and fire breath (quadruped with wings, can fly, ranged fire breath, very strong)"),
]


def forge(item):
    key, desc = item
    folder = tempfile.mkdtemp(prefix="roster-")
    t = time.time()
    for attempt in range(2):
        try:
            out = server.forge_text(desc, folder)
            out["id"] = key
            print("  %-12s %-28s %3.0fs" % (key, out.get("name"), time.time() - t), flush=True)
            return key, out
        except Exception as e:
            print("  %s failed (%s), %s" % (key, e, "retrying" if attempt == 0 else "giving up"), flush=True)
    return key, None


def main():
    only = set(sys.argv[1:])
    path = os.path.join(ROOT, "js", "roster.js")
    old = {}
    if os.path.exists(path):
        text = open(path, encoding="utf-8").read()
        old = {f["id"]: f for f in json.loads(text[text.index("ROSTER = ") + 9:text.rindex("]") + 1])}
    todo = [r for r in ROSTER if not only or r[0] in only]
    print("Forging %d fighters..." % len(todo), flush=True)
    with cf.ThreadPoolExecutor(6) as ex:
        new = dict(ex.map(forge, todo))
    fighters = [new.get(k) or old.get(k) for k, _ in ROSTER]
    fighters = [f for f in fighters if f]
    with open(path, "w", encoding="utf-8") as f:
        f.write("// The AI opponents of the ladder, easiest first. Made by tools/forge_roster.py (Claude designs them from a description).\n\n")
        f.write("var Game = window.Game || (window.Game = {});\n\nGame.ROSTER = " + json.dumps(fighters, indent=1) + ";\n")
    print("Wrote %d fighters to js/roster.js" % len(fighters))


if __name__ == "__main__":
    main()
