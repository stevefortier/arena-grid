# The Arena Grid

A top-down tile-dodging arena game in a single HTML file. Four athletes, one programmable floor, 75 attack patterns — last one standing wins.

**Play it: https://stevefortier.github.io/arena-grid/**

## How it plays

- The obsidian floor runs **75 choreographed attack patterns** (sweeps, spirals, serpent tunnels, closing walls, musical chairs…), shuffled every match.
- Tiles pulse **yellow** as a warning, then burn **red**. Touching red costs 8 points, with a short mercy window between hits. Hit 0 and you collapse.
- Falling orbs are worth a single point. Survival is about dodging, not farming.
- **Jump** clears fire and other athletes — but some patterns burn too high to jump.
- Athletes have body collision: shoulder your rivals into the fire when the floor squeezes everyone into a one-tile corridor.
- The floor accelerates every pattern until somebody wins.

## Controls

| | Keyboard | Touch |
|---|---|---|
| Move | WASD / arrows | left joystick |
| Jump | Space | JUMP button |
| Pause | P / Esc | ❚❚ button |

## AR mode

On a phone, tap **AR Mode 📷**: point the camera at your floor, drag the four corners to fit the room, and the arena renders perspective-projected onto the real floor over the camera feed. Keyframe-anchored visual tracking keeps the grid glued to the floor as the camera moves.

Tap **🎯** and then tap any physical object in view (a doll, a toy) — the tracker locks onto it and your athlete chases wherever it stands on the real floor. Move the object, dodge the fire. The **🏃/🧲** button toggles chase mode vs snap mode: in snap mode the object's position *is* the athlete's position (ground truth), and virtual athletes can't shove it — the model for a future setup where projectors draw the tiles on a real floor and the participants are actual people.

## Tech

No build, no dependencies — one `index.html` with canvas 2D. Each floor pattern is a pure function `f(col, row, t) → burning?`; the yellow warnings are derived by sampling the pattern up to one second into the future, and an early-release rule guarantees the next safe zone opens before the current one ignites. AR mode is a projective homography (camera feed + user-marked floor quad); the game logic itself always runs in flat arena space.

Built with [Claude Code](https://claude.com/claude-code).
