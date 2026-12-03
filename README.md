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

**Many players, one camera** — everyone visible is tracked as an *object*, not a set of keypoints: per-frame person detections (connected components of the segmentation mask, with per-person feet and a two-zone torso/legs jersey signature) are matched to persistent tracks by a globally-optimal assignment over motion + appearance + size, so identities can't be duplicated or swapped by construction. Occluded people coast on floor-anchored momentum until they reappear; a person who leaves frame entirely is *re-identified* by their remembered jersey signature when they return (only on an unambiguous match — a same-jersey teammate is never grabbed by mistake). Each tracked person gets an id-labeled box on screen. Tap **🎯** and then tap each player in turn to bind them to athletes — the one-device version of everyone selecting themselves on the host's feed.

## LAN multiplayer

In AR mode, the host taps **📡** to open a session and gets a 4-letter code plus a join link. Friends on the same network open the link (or tap **Join LAN 🔗** and enter the code): the connection is WebRTC peer-to-peer — on a shared LAN the video and game data flow device-to-device. Every joiner sees the host's live AR camera view with the game projected on it, taps *their own* doll (or their shoes) on that view to claim an athlete, and from then on that physical object is their ground-truth position. A joining phone can go into **pocket mode (👖)**: the screen stays awake and the phone vibrates — short buzz on a yellow warning tile, long buzz in the fire (Android; iPhones don't expose web vibration, so the full-screen color alarm does the job). Up to three joiners plus the host.

## Testing

- **Footage mode** — exercise the full CV pipeline on real video instead of the camera: open [`?video`](https://stevefortier.github.io/arena-grid/?video) (loads a CC-licensed FIFA Beach Soccer clip from Wikimedia Commons), pass your own with `?video=<url>` (needs CORS), or just **drag-and-drop any video file** onto the start screen. Calibrate the grid on the pitch, tap players as dolls, and watch the metrics pill (features, re-anchors, weak-frame %).
- **3D ground-truth worlds** — from the main menu (or `?world=pitch|parquet|asphalt&cam=orbit|handheld&n=<1-8>`): a three.js scene with skeletal runners becomes the "camera feed", with exact projective truth and an on-screen 👥 −/+ control for the crowd size. Used to exercise the full AR + tracking stack against truth that can be trusted.
- **Self-test suite** — [`?selftest`](https://stevefortier.github.io/arena-grid/?selftest) runs 13 ground-truth scenarios: S0 proves every burn is yellow-warned across all 75 patterns; S1/S2 measure anchor error against a scripted camera; S3 doll tracking; S5/S7 real sports footage; S6 relocalization after total loss; S8/S9 3D worlds (anchor + feet + grounded-ness vs skeletal truth); S10 same-jersey twins on crossing paths; S11 a six-runner crowd with paired jerseys — including a mid-run total tracking outage that must be survived by re-identification (≈95-100% identity); S12 a tight eight-runner mob on a host-style camera with six players claimed, scored on identity retention against per-runner skeletal truth. Headless: `./test/run.sh` (exit 0 iff all pass) — it also runs an end-to-end claim-flow test that taps 🎯 and each of six runners and asserts the roster grows to six athletes bound to six distinct person-tracks.

## Tech

No build, no dependencies — one `index.html` with canvas 2D. Each floor pattern is a pure function `f(col, row, t) → burning?`; the yellow warnings are derived by sampling the pattern up to one second into the future, and an early-release rule guarantees the next safe zone opens before the current one ignites. AR mode is a projective homography (camera feed + user-marked floor quad); the game logic itself always runs in flat arena space.

Built with [Claude Code](https://claude.com/claude-code).
