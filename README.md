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

Tap **🎯** and then tap any physical object in view (a doll, a toy) — the tracker locks onto it and your athlete chases wherever it stands on the real floor. Move the object, dodge the fire. The **🏃/🧲** button toggles chase mode vs snap mode: in snap mode the object's position *is* the athlete's position (ground truth), and virtual athletes can't shove it.

Tap **🧍** to make a *person* the controller: MoveNet pose estimation (TensorFlow.js, loaded on demand — needs this hosted page, not an embedded copy) tracks their skeleton, and the player position is the midpoint between their two ankles. Point the phone at a friend standing in the arena and let the floor hunt them. This is the model for the end-game setup: projectors drawing the tiles on a real floor, with actual people as the athletes.

## LAN multiplayer

In AR mode, the host taps **📡** to open a session and gets a 4-letter code plus a join link. Friends on the same network open the link (or tap **Join LAN 🔗** and enter the code): the connection is WebRTC peer-to-peer — on a shared LAN the video and game data flow device-to-device. Every joiner sees the host's live AR camera view with the game projected on it, taps *their own* doll (or their shoes) on that view to claim an athlete, and from then on that physical object is their ground-truth position. A joining phone can go into **pocket mode (👖)**: the screen stays awake and the phone vibrates — short buzz on a yellow warning tile, long buzz in the fire (Android; iPhones don't expose web vibration, so the full-screen color alarm does the job). Up to three joiners plus the host.

## Testing

- **Footage mode** — exercise the full CV pipeline on real video instead of the camera: open [`?video`](https://stevefortier.github.io/arena-grid/?video) (loads a CC-licensed FIFA Beach Soccer clip from Wikimedia Commons), pass your own with `?video=<url>` (needs CORS), or just **drag-and-drop any video file** onto the start screen. Calibrate the grid on the pitch, tap players as dolls, and watch the metrics pill (features, re-anchors, weak-frame %).
- **Self-test suite** — [`?selftest`](https://stevefortier.github.io/arena-grid/?selftest) runs synthetic ground-truth scenarios: S0 proves every burn is yellow-warned across all 75 patterns; S1/S2 measure anchor error in pixels against a scripted camera (pan/rotate/zoom, with and without moving players); S3 measures doll-tracking error on a known path. Headless: `./test/run.sh` (exit 0 iff all pass). Typical numbers: anchor ≤1px mean clean, ≤2px with crossing players; doll ≈2px.

## Tech

No build, no dependencies — one `index.html` with canvas 2D. Each floor pattern is a pure function `f(col, row, t) → burning?`; the yellow warnings are derived by sampling the pattern up to one second into the future, and an early-release rule guarantees the next safe zone opens before the current one ignites. AR mode is a projective homography (camera feed + user-marked floor quad); the game logic itself always runs in flat arena space.

Built with [Claude Code](https://claude.com/claude-code).
