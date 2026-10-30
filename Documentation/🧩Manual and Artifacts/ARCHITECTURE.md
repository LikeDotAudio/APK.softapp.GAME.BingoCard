# Architecture — Bingo Cards

One file, `index.html`: inline CSS, markup and one `<script>`. No build; mqtt.js only when a broker is reachable.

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
| Win check | `checkBingo(card)`, `checkAll()` | Counts full rows and columns per the selected mode; toggles `.win-tag`. Runs after every dab, after every caller update, and on a mode change. |
| Caller state | `calledNumbers()` | Reads `localStorage['apk.games.bingo.drawn']`: `{drawn, at}` younger than 12 h → the list; anything else → null (free dab). |
| Sync | `syncToCaller()` | Status line (`No caller — free dab` / `Caller: n of 75 drawn`), un-dab uncalled cells, `checkAll()`. Fired by the `storage` event and by every bus message. |
| Bus | `joinBus()` | Same broker and library choice as the caller (`oa_bus_url` → `parent.OS.brokerUrl()` → `ws(s)://<bench host>:9001`; `parent.mqtt` → `/FrontEnd/vendor/mqtt.min.js`). Each message on the topic is mirrored into the local key (empty → key removed), then `syncToCaller()`. |

The payload contract is in GAME.bingo's ARCHITECTURE page; both pages carry the same three constants (`DRAWN_KEY`, `DRAWN_TOPIC`, `DRAWN_TTL_MS`).
