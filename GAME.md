# Game: (name not chosen yet), Team Venus

Shared notes for this team and its AI agents. Agents: read this at the start of every session and keep it short and current.

## Team
- Size: (number of people)
- (names)

## Concept
Two players each paint a fighter. An AI (Claude) looks at each drawing, redraws it as a retro pixel-art figure, gives it stats and moves, and then the two figures fight on their own while the players watch.

## Design decisions
- **Players:** one screen, take turns (P1 draws, then P2, then the fight).
- **Drawing:** simple paint tool (a few brushes, ~6 colours, eraser), 60-second timer.
- **AI:** Claude (Anthropic API), reached through a small local Python helper (`server.py`) that serves the game and makes the Claude calls. The API key lives in a file outside the repo, never in the browser or git. Without the helper (Live Server, GitHub Pages), the game falls back to test mode.
- **Pixel art:** the game itself turns the drawing into a 32×32 sprite (crop to the ink, then the most common colour per cell). Tested and looks like the drawing. Claude does NOT draw pixels.
- **What the AI does:** it guesses everything from the drawing alone (no weapon picker): name, taunt, which way the figure faces, stats, personality and moves (from a fixed menu of move types). One call per fighter, before the fight. P1's call runs while P2 draws.
- **Test mode (no AI):** stats from shape/colour; facing guessed from the side with the longer sticking-out part.
- **Balance:** the AI judges fully freely. The game only clamps values so nothing breaks. (Sim test: ~19% of fights end in under 5s; accepted.)
- **Fight:** pure watching, no player input. Side-view stage with floor, gravity, knockback and projectiles. Internal resolution 400×300, shown at 2× (800×600).
- **Match:** best of 3, 30-second rounds. When time runs out, more health wins. The round loser gets 10 extra seconds to add to their drawing: the sprite updates instantly, stats are kept plus a small fixed bonus (no new AI call).
- **Style:** retro pixel / arcade.

### Update: AI-made fighters (decided, not built yet)
- Claude interprets the drawing loosely (e.g. "knight with sword and shield", "elephant") and turns it into a cool old-school arcade fighting-game character, not a faithful copy.
- Claude draws **6+ poses** per fighter: stand, 2 walk frames, wind-up, strike, block/hurt (and KO). Weapons are really used in the poses: swords slash, shields block, guns fire, trunks swing.
- 4 body types: two-legged, four-legged, blob/other, flying. Claude picks the closest one.
- Held items get actions (sword, shield, gun, staff, ...).
- Claude sets the real size (mouse tiny, human normal, elephant ~2x, capped to fit the stage). Bigger means more health, a bigger target, and slower.
- Claude is reached through the local helper using the Claude Code login on this machine (no API key).
- P1's fighter is forged while P2 draws. If a pose fails, the plain pixelated drawing is used.

## How to play with the Claude forge
- In a terminal in this folder: `python3 server.py`, then open http://localhost:8000
- Needs Claude Code installed and logged in on this computer. Each fighter takes ~1.5-2 min (P1's forge runs while P2 draws).
- Live Server / GitHub Pages still work, but in test mode (no AI).
- With Claude fighters, the round loser powers up (+15% HP) without redrawing (no second forge wait).

## Controls
- Mouse: draw (colours, 2 brush sizes, eraser, clear, "Done!")
- Space / Enter / click: continue between screens
- `index.html?demo`: two built-in doodles fight on their own (for testing)

## Files
- `index.html`: page and script loading order
- `style.css`: page styling
- `js/main.js`: screen flow (title, drawing, forge, intro, fight, round end, champion) and game loop
- `js/paint.js`: drawing screen with timer
- `js/pixelate.js`: drawing -> 32x32 pixel sprite (+ white hit-flash copy, shape facts, facing guess)
- `js/forge.js`: drawing -> fighter description; `Game.cleanSpec` clamps any source (test mode now, Claude later)
- `js/moves.js`: move types (melee, projectile, dash, shield, area, heal, slam) and `Game.hit`
- `js/fighter.js`: one fighter: brain, physics, drawing
- `js/arena.js`: stage, projectiles, effects, round clock, background
- `js/ui.js`: text, health bars, fighter cards
- `js/demo.js`: built-in doodles for demo mode (`?demo=doodles`)
- `js/demo_fighters.js`: two Claude-forged fighters with poses (`?demo`)
- `js/poses.js`: turns the AI's SVG poses into sprites
- `server.py`: local helper: serves the game and forges fighters with Claude (design + idle pose, then 6 poses in parallel)
- `game.json`: title and description for the workshop gallery

## Currently working on
- (person / agent: what, which files)

## Status
- Playable in test mode (no AI): draw -> pixel fighter -> best-of-3 fight -> 10s power-up redraw for the round loser.
- Engine tested headlessly: 400 rounds, ~89% KO, median round ~15s, no errors.

## Ideas / next steps
- Sounds, pixel font, title name.

## In progress: puppet animation (decided 2026-11-29, not finished)
- Goal: more animation, faster forge. Claude (Sonnet, one call) draws each fighter ONCE, cut into parts on a fixed skeleton; the game animates the parts.
- Done: `js/rig_templates.js` (skeletons for biped, quadruped, blob, flyer; not loaded yet, game unchanged).
- Still to do:
  1. `server.py`: one-call forge with `--model sonnet`, returns `parts` (SVG per part) + moves with a `style` (slash, overhead, thrust, shoot, punch, kick, spin, headbutt, stomp, whip, bite, tailwhip, cast, wingbeat, bodyslam).
  2. `js/rig.js`: render parts, compute part matrices from pivots, plant feet on the ground, procedural animations (idle, walk, jump, block, hurt, KO fall, victory, taunt + weapon-specific attacks).
  3. Fighter/arena: weapon trails, dash afterimages, camera zoom on big hits, squash and stretch, muzzle flash; animated previews on the forge screen and intro cards.
  4. Re-forge the knight and elephant demo fighters as puppets; measure the forge time.
