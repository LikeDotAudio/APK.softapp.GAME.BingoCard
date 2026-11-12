# Delivery — Bingo Cards

How `GAME.BingoCard` is built, checked and shipped, and where it lands.

## Build and check

There is no build: `index.html` and `display.json` are served as they sit in the repo. There is no CI workflow; the unit tests are `node --test` in this folder (`test/rules.test.js`), and the caller–cards agreement test is the parent's `node --test` (`GAMES/test/bingo-pair.test.js`). The check used on 2026-10-30 was a scripted headless-Chrome run (Chrome DevTools Protocol) of the page, asserting on the DOM and on page errors:

* fill a row in free-dab mode (BINGO! shows), then let the caller's draw hold only one of its numbers: the tag goes to `none` (it stayed `block` before);
* with a row dabbed, switch CHOOSE GAME to Full House: the tag goes to `none` at once (before, only on the next dab);
* with the caller drawing on `http://localhost:…` and the cards opened on `http://127.0.0.1:…` — another origin, so no shared localStorage — the cards read `Caller: 1 of 75 drawn` over the bench broker.

## Where it lands

1. **GitHub** — `https://github.com/LikeDotAudio/APK.softapp.GAME.BingoCard`, pushed by hand or by the monorepo's `.apk.scripts/deploy_all.py` (push every submodule, then bump the pointers in `APK.softapp.GAMES` and APK.audio).
2. **The bench** — the repo is the submodule `PODS/POD.THIN/Softapps/GAMES/GAME.BingoCard`. The web-static image (stack `WEB.Frontend-Assets`) bakes the whole Softapps tree (`COPY PODS/POD.THIN/Softapps /srv/www/Softapps`), and the launcher opens `APK:Softapps/GAMES/GAME.BingoCard/index.html` in an iframe (`display.json` → `app`). An edit reaches the running bench only after `PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh WEB.Frontend-Assets`. Storage-Portal (`DATABASE.server.SQL`) no longer carries Softapps (PLAN-3421.01), so it needs no rebuild.
3. **Anywhere else** — open `index.html` from disk or any static server.

There is no public live URL: no workflow publishes this repo to a site.

## Not automated

* No CI: `node --test` (here and in GAMES) and the headless-Chrome check above are run by hand; `check.sh webtokens` holds the vendored contract to the source.
* Pushing, bumping the parent pointers and rebuilding the web-static image are manual steps.

## Delivered 2026-10-31: portable file names (no `:` `|` or case twins)

- The monorepo now checks out on Windows and macOS: no tracked name holds `<>:"|?*`, a trailing dot or space, a device name or a case-only twin. Colon folders became dot folders (the POD.x convention).
- `vendor/apk-contracts/` re-synced: the bundled topic grammar names its producer `PLUGIN.CHROMECAST/SRC/Discovery.ChromeCast/src/lib.rs`. No behaviour change.

## Delivered from the 2026-10-30 audit

GAME.BingoCard is the cards half of a two-tile game in the APK:OS Launch Pad (Games → Chance), served from the web-static image; its caller is GAME.bingo.

- **One shared softapp bus helper** — the inline `joinBus()` (broker URL guess + script-tag mqtt.js loader) is gone; the page loads `/FrontEnd/shared/apk-bus.js` (WEB.Frontend-Assets, foundation W09) and subscribes with `APKBus.connect().subscribe()`, still silent with no broker. The helper restates the subscription after a reconnect. Live after `up-stack.sh WEB.Frontend-Assets`.
- **Drawn contract written down once, with a version** — topic and reader come from the monorepo's BingoDrawn contract (`contracts/src/games-rule.ts`, foundation W01), vendored as `vendor/apk-contracts/apk-contracts.global.js` (drift-checked by `check.sh webtokens`); the caller now sends `schemaVersion: 1`, and `parseBingoDrawn` refuses any other version, so the cards check it. The local key and TTL now come from the contract too (below).
- **Win rules and draw tested** — `isWin(marked, mode)` pulled out of `checkBingo()`; `test/rules.test.js` (`node --test`, 12 cases): every row/column/diagonal for Any 1 Line, two rows, two columns, full house, the deal ranges, `readCalled()` against the contract, the subscription topic, mirror and RESET. (There is no four-corners mode in the page; the "undab on call" step is DOM-only and covered by the headless-Chrome check.) 12/12 pass.
- **`172.16.0.0/12` as a bench origin** — the page's own fallback is gone; `apk-bus.js`'s `isBenchHost()` includes `172.16/12` (and loopback, 10/8, 192.168/16, `.local`).
- **WS-05 the softapp's MQTT client** (from the SDK/contracts audit) — closed by the shared-bus-helper item above: the page has no broker guess and no mqtt.js loader of its own. `/FrontEnd/shared/apk-bus.js` seeds the broker the way the shell does (`oa_bus_url`, the parent `OS.brokerUrl()`/`OS.busClient` when framed, the page origin's `/mqtt` on a bench address, never a public broker) and loads the one vendored mqtt.js. Verified: the recipe grep (`:9001|test.mosquitto|from "mqtt"|vendor/mqtt.min.js`) is empty outside `vendor/`; `node --test` passes. Contract bundle re-vendored to the current `contracts/generated/web`.
- **Local key and TTL from the contract** — `DRAWN_KEY` is now `APKContracts.BINGO_DRAWN_STORAGE_KEY` and the 12 h expiry is `APKContracts.bingoDrawnIsLive(at, now)` (root contracts 36273b972, bundle d389f57ca/721bc6468, from this batch's handoff); the page declares no key literal and no `DRAWN_TTL_MS`. Re-vendored; `vendor_contract_web.py --check` ok; `GAMES/test/bingo-pair.test.js` now asserts both pages take key, TTL and topic from the contract; `node --test` in GAMES 76/76.

## Delivered 2026-11-11 – 2026-11-12

From this repository's own commits (the commit message is the record):

- vendor: apk-contracts web bundle refreshed from contracts/generated/web (report.ts: LogLine + ProblemRecord, System/Problems family) (`0f70720`)
- vendor/apk-softapp: re-vendored — every problem card is reported through the SDK (ROAD-3695 step 2) (`6df6a9e`)
- vendor: apk-contracts web bundle refreshed from contracts/generated/web (five report codes, ROAD-3695; unit-gate, ROAD-3684) (`6f837e7`)
- re-vendor apk-contracts web bundle: contracts 2.4.0 retires APK.audio/Tests/{suite} (ROAD-3729) (`b33cf73`)
- wiki: lanes, README and smoke result refreshed (wiki.py + smoke.py) (`53731db`)
- docs(smoke): pass — results in the wiki (`dbdddd6`)
- vendor: apk-contracts re-vendored (contracts gained the youtube_audio problem codes, root f013ba68a) (`f406bf4`)
- vendor/apk-contracts: refresh to contracts/generated/web after ROAD-3759 (contracts split; CHAT_TOPIC origin note) (`a2b894c`)
- vendor: apk-softapp / apk-table re-joined from their parts (one GENERATED banner line; ROAD-3762) (`f8419f7`)

## Releases
- **Released `2.0.0`, tag `v2.0.0`** (2026-11-01, ROAD-3452, the owner's V2) — no SDK pin; every manifest says 2.0.0; GitHub release `v2.0.0`.
