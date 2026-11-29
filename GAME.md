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

## Controls
- Mouse: draw

## Files
- `index.html`: page and script loading order
- `style.css`: page styling
- `js/main.js`: game loop and wiring
- `game.json`: title and description for the workshop gallery

## Currently working on
- (person / agent: what, which files)

## Ideas / next steps
- Test mode without AI (random stats) so the game also works without a key.
- First playable version: draw → AI figure → fight.
