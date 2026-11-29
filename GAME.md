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
- **AI:** Claude (Anthropic API). The player types in the API key when the game starts. It's kept in the browser only, never in the repo.
- **What the AI does:** it guesses everything from the drawing alone (no weapon picker) and redraws it as a pixel-art figure (Claude returns a pixel grid, the game draws it). It plans the stats and moves *before* the fight, and the game then animates the fight without calling the AI again.
- **Balance:** the AI judges freely. No fixed stat budget.
- **Fight:** pure watching, no player input. Side-view stage with floor, gravity, knockback and projectiles.
- **Match:** best of 3, 30-second rounds. When time runs out, more health wins. The round loser gets 10 extra seconds to add to their drawing (the AI then re-reads it).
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
