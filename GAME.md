# Game: (name not chosen yet), Team Venus

Shared notes for this team and its AI agents. Agents: read this at the start of every session and keep it short and current.

## Team
- Size: (number of people)
- (names)

## Concept
Single player: you draw a fighter, Claude forges it into an animated arcade puppet, and you control it with the keyboard up a ladder of 12 AI opponents (pre-made by Claude, easiest first, a dragon as final boss). Best of 3 per opponent; lose and you can retry that opponent or draw a new fighter.

## Design decisions
- **Players:** one screen, take turns (P1 draws, then P2, then the fight).
- **Drawing:** simple paint tool (a few brushes, ~6 colours, eraser), 60-second timer.
- **AI:** Claude (Anthropic API), reached through a small local Python helper (`server.py`) that serves the game and makes the Claude calls. The API key lives in a file outside the repo, never in the browser or git. Without the helper (Live Server, GitHub Pages), the game falls back to test mode.
- **Pixel art:** the game itself turns the drawing into a 32×32 sprite (crop to the ink, then the most common colour per cell). Tested and looks like the drawing. Claude does NOT draw pixels.
- **What the AI does:** it guesses everything from the drawing alone (no weapon picker): name, taunt, which way the figure faces, stats, personality and moves (from a fixed menu of move types). One call per fighter, before the fight. P1's call runs while P2 draws.
- **Test mode (no AI):** stats from shape/colour; facing guessed from the side with the longer sticking-out part.
- **Balance:** the AI judges fully freely. The game only clamps values so nothing breaks. (Sim test: ~19% of fights end in under 5s; accepted.)
- **Fight:** pure watching, no player input. Side-view stage with floor, gravity, knockback and projectiles. Internal resolution 400×300, shown at 2× (800×600).
- **Match:** best of 3, 30-second rounds. When time runs out, more health wins. Fighters stay unchanged between rounds (no redraw or power-up for now).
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
- Needs Claude Code installed and logged in on this computer. Each fighter takes ~15-20 s (P1's forge runs while P2 draws).
- Live Server / GitHub Pages still work, but in test mode (no AI).

## Flying and shooting
- Claude says per fighter `canFly` and `ranged` (older fighters / test mode: guessed from the description).
- Only fighters with a ranged weapon (gun, bow, blaster, wand, fire breath...) get projectile moves; others' shots become a charge.
- Flyers hover (~45 px), dive to attack, then climb back up. Ground fighters' close attacks only connect at the same height (or when jumping); shots aim at the target, so they can hit flyers. Bipeds and quadrupeds can have a `wings` part.

## Sound (`js/sound.js`)
- All sounds generated in the browser (retro style, no files). Each fighter has a sound profile (voice, weapon, footsteps, signature sound) picked by Claude in the forge, or guessed from its description.
- Announcer and spoken taunts use the browser's built-in speech voice. Chiptune music speeds up in the last 10 s; crowd cheers on big hits and KOs.
- M mutes (remembered in the browser).

## Single player and ladder (current)
- `js/roster.js`: the 12 AI opponents (slime, bee, wolf, sword fighter, archer, pirate, ninja, wizard, robot, bear, elephant, dragon). Remake with `python3 tools/forge_roster.py` (all) or `python3 tools/forge_roster.py wolf bee` (some); descriptions are in that script.
- Opponents get sharper higher up the ladder (`aiSharpness` in `js/main.js`: how often the AI decides).
- `js/input.js`: keyboard state; the player's fighter: arrows move, Space jumps (flyers fly up and down), A S D = moves 1-3.
- `?demo`: two random roster fighters fight each other.
- (The earlier two-player design notes above are partly outdated: there is now one human player.)

## Arcade extras (`js/specials.js`, `js/score.js`, `js/stages.js`)
- Super meter fills from dealing and taking hits; F fires the fighter's super (rush = flurry of hits, barrage = shower of shots, quake = leap + shockwave) with a freeze-frame banner. Claude names the super in the forge (`super` in server.py); roster supers are in `ROSTER_SUPERS` in specials.js.
- Forward+attack = lunge, Down+attack = sweep (trips), Down then Forward+attack = EX version (stronger, costs 1/4 meter), A+S up close = throw.
- Hold back = block (1/4 damage); pressing back just before a hit (0.15 s) = parry (no damage, attacker stunned).
- Combo counter (hits within 1.1 s), dizzy (too much damage too fast), rage (below 25% health: +30% damage for 7 s, once per round). A clean hit interrupts the target's wind-up.
- The AI opponents use all of this too, more often higher up the ladder.
- Score: hits, combos, parries, supers, round bonuses (time, health, PERFECT), stage clear. High scores (top 8, 3 initials) are kept in the browser; the title screen alternates controls and the high score list.
- Each opponent has its own stage (swamp, meadow, pine forest, castle, greenwood, pirate deck, rooftops, wizard tower, factory, snowy peaks, savanna, volcano) with moving details.

## Controls
- Mouse: draw (colours, 2 brush sizes, eraser, clear, "Done!")
- Arrows: move; Space (or ↑) jump (flyers: Space/↑ fly up, ↓ fly down)
- A / S / D: the fighter's moves 1-3; F: super (when the meter flashes)
- Forward+attack: lunge; Down+attack: sweep; Down, Forward+attack: EX move; A+S close: throw; hold Back: block / parry
- After a defeat: Space = retry (score kept), N = draw a new fighter (ends the run, high score entry)
- M: sound on/off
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
- `js/arena.js`: projectiles, effects, round clock, super freeze, combo display
- `js/specials.js`: super, EX, lunge, sweep, throw, block/parry, combo, dizzy, rage
- `js/score.js`: score and high score list
- `js/stages.js`: the 13 stage backgrounds and their animations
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

## Puppet fighters (current)
- Claude (Sonnet, one call, ~15-20 s) draws each fighter ONCE, cut into parts on a skeleton (`js/rig_templates.js`: biped, quadruped, blob, flyer). `js/rig.js` animates the parts: idle, walk, jump, block, hurt, KO fall, taunt, victory, and weapon-specific attacks (slash, overhead, thrust, shoot, punch, kick, spin, headbutt, stomp, whip, bite, tailwhip, cast, wingbeat, bodyslam).
- Effects: weapon trails, dash afterimages, camera zoom on big hits and KOs, squash and stretch, muzzle flash, magic glow.
- Model: `FORGE_MODEL` environment variable (default `sonnet`).
- The older 7-frame pose fighters (`js/poses.js`) still work but are no longer produced.
