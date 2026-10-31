# Architecture — Bingo Cards

One page, `index.html`: inline CSS, markup and one inline `<script>`, after two script tags — the vendored contract `vendor/apk-contracts/apk-contracts.global.js` (`window.APKContracts`) and the shell's bus helper `/FrontEnd/shared/apk-bus.js` (`window.APKBus`). No build.

## Using it

* Three cards are dealt on load (`initGame()`): each column draws five distinct numbers from its band (B 1–15 … O 61–75); the centre is a pre-dabbed free space.
* Click a cell to dab or un-dab it. With a caller running, an uncalled number flashes (`not-called`) and is not dabbed.
* CHOOSE GAME: Any 1 Line (row, column or diagonal), Two Horizontal Lines, Two Vertical Lines, Full House. A winning card shows BINGO!.
* Export to Sheets downloads `anthony_bingo_cards.csv` (`Card Number,B,I,N,G,O`, five rows per card).
* NEW GAME needs three presses.

## Inside

| Piece | Where | What |
| --- | --- | --- |
| Deal | `initGame()`, `createBingoCard()`, `getRandomNumbers()` | Builds 3 × 25 cells; the click handler consults `calledNumbers()`. |
| Win check | `isWin(marked, mode)`, `checkBingo(card)`, `checkAll()` | `isWin` is the pure rule over a 5×5 boolean grid (any line incl. diagonals, two rows, two columns, full house); `checkBingo` reads the dabs and toggles `.win-tag`. Runs after every dab, after every caller update, and on a mode change. |
| Caller state | `calledNumbers()`, `readCalled()` | Reads `localStorage['apk.games.bingo.drawn']` with the contract's `parseBingoDrawn`: a BingoDrawn v1 document younger than 12 h → the list; anything else → null (free dab). |
| Sync | `syncToCaller()` | Status line (`No caller — free dab` / `Caller: n of 75 drawn`), un-dab uncalled cells, `checkAll()`. Fired by the `storage` event and by every bus message. |
| Bus | `APKBus.connect().subscribe()` | The broker choice, the shell handshake, mqtt.js and resubscribing after a reconnect are the helper's (`/FrontEnd/shared/apk-bus.js`). Each message on `Topics.games.bingoDrawn()` is mirrored into the local key (empty → key removed), then `syncToCaller()`. |

The payload contract is BingoDrawn in the monorepo's `contracts/` (see GAME.bingo's ARCHITECTURE page). The topic, the local key (`BINGO_DRAWN_STORAGE_KEY`) and the 12 h TTL (`bingoDrawnIsLive`) all come from it; `GAMES/test/bingo-pair.test.js` checks both pages take them from the contract.

## The manifest's `topic`

`display.json`'s `topic` (`APK.audio/Gui/Display/Games_BingoCard`) is the shell's address for the WINDOW (WEB.OsApi `server.py` defaults it; the desktop card shows it), not the game's channel.

## Tests

`node --test` runs `test/rules.test.js` (12 cases).
