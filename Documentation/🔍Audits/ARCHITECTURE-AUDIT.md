# 🔍 Architecture audit — GAME.BingoCard (2026-10-30)

Audited against the APK.audio multi-repo architecture standard: coupling, boundaries, duplication, contracts.
← [Audits](INDEX.md) · Improvements: [🛣Roadmap/IMPROVEMENTS.md](../%F0%9F%9B%A3Roadmap/IMPROVEMENTS.md)

## Bounded context
Three 5×5 bingo cards — draw, dab, four win rules, CSV export — and the card half of a game whose caller is GAME.bingo. One self-contained `index.html` (18 KB, inline CSS and script, no build) plus `display.json`. Everything was read.

## Context map
| Talks to | How (topic / endpoint / file / import) | Relationship |
|---|---|---|
| GAME.bingo (the caller) | subscribes to retained `APK.audio/Games/Bingo/Drawn`, BingoDrawn v1, empty = reset; also `localStorage['apk.games.bingo.drawn']` + `storage` event | Customer of the root `contracts/` BingoDrawn Published Language |
| root `contracts/` | vendored `vendor/apk-contracts/apk-contracts.global.js` (`Topics.games.bingoDrawn`, `parseBingoDrawn`) | Conformist (drift-checked copy) |
| WEB.Frontend-Assets | `/FrontEnd/shared/apk-bus.js` (broker choice, shell handshake, mqtt.js) | Conformist (shared helper) |
| WEB.OsApi walker | `display.json` (`id` `Games_BingoCard`, group Games › Chance) | Conformist |

## Scorecard
| Category | Score (0–3) | Finding |
|---|---|---|
| Coupling & Cohesion | 3 | talks to the caller only over the bus or browser storage; the topic comes from the shared contract |
| Boundary Integrity | 3 | the payload's shape is the root contract's BingoDrawn, read with its own rule |
| Duplication Control | 2 | bus client and topic/reader are shared; the local key and TTL are still a constant per page (pinned equal by the GAMES test) |
| Testing & Contracts | 3 | `node --test` covers the win rules and the contract read; GAMES runs caller↔cards end to end |
| Change management | 3 | the payload carries `schemaVersion: 1`, and another version reads as no caller |
Score key: 3 meets the standard · 2 minor gaps · 1 significant gaps · 0 absent / violated.

## Findings
1. **Good: bus first, local fallback.** The cards join a caller on any machine through a retained topic (`APKBus` subscription), and mirror into `localStorage` so one read path serves both (`calledNumbers()`). Every failure is silent and the page still works alone.
2. **Good: prefers the shell's broker answer.** Through `APKBus` the page uses the OS shell's own session when framed, the single source in `POD.THIN/OS/DataBus/config`.
3. **Local key and TTL still per page.** `DRAWN_KEY` and `DRAWN_TTL_MS` are declared here and in GAME.bingo (the contract does not name them yet — handoff filed to root `contracts/`); `GAMES/test/bingo-pair.test.js` fails if they diverge.
