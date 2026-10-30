# Delivery — Bingo Cards

How `GAME.BingoCard` is built, checked and shipped, and where it lands.

## Build and check

There is no build: `index.html` and `display.json` are served as they sit in the repo. There is no CI workflow and no test suite in this repo. The check used on 2026-10-30 was a scripted headless-Chrome run (Chrome DevTools Protocol) of the page, asserting on the DOM and on page errors:

* fill a row in free-dab mode (BINGO! shows), then let the caller's draw hold only one of its numbers: the tag goes to `none` (it stayed `block` before);
* with a row dabbed, switch CHOOSE GAME to Full House: the tag goes to `none` at once (before, only on the next dab);
* with the caller drawing on `http://localhost:…` and the cards opened on `http://127.0.0.1:…` — another origin, so no shared localStorage — the cards read `Caller: 1 of 75 drawn` over the bench broker.

## Where it lands

1. **GitHub** — `https://github.com/LikeDotAudio/APK.softapp.GAME.BingoCard`, pushed by hand or by the monorepo's `.apk.scripts/deploy_all.py` (push every submodule, then bump the pointers in `APK.softapp.GAMES` and APK.audio).
2. **The bench** — the repo is the submodule `PODS/POD.THIN/Softapps/GAMES/GAME.BingoCard`. The web-static image (stack `WEB.Frontend-Assets`) bakes the whole Softapps tree (`COPY PODS/POD.THIN/Softapps /srv/www/Softapps`), and the launcher opens `APK:Softapps/GAMES/GAME.BingoCard/index.html` in an iframe (`display.json` → `app`). An edit reaches the running bench only after `PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh WEB.Frontend-Assets`. Storage-Portal (`DATABASE.server.SQL`) no longer carries Softapps (PLAN-3421.01), so it needs no rebuild.
3. **Anywhere else** — open `index.html` from disk or any static server.

There is no public live URL: no workflow publishes this repo to a site.

## Not automated

* No tests and no CI: the headless-Chrome check above is run by hand.
* Pushing, bumping the parent pointers and rebuilding the web-static image are manual steps.
