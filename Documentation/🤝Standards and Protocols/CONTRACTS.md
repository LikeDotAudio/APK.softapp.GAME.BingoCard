# Contracts — Bingo Cards

← [Repo README](../../README.md)

## MQTT

| Topic | Direction | Payload | Kept at |
|---|---|---|---|
| `APK.audio/Games/Bingo/Drawn` | subscribe | BingoDrawn v1; empty means reset | `index.html:245` |

## Storage and files

| Item | Content | Kept at |
|---|---|---|
| `localStorage['apk.games.bingo.drawn']` | mirror of the last message | `index.html:244` |
| `anthony_bingo_cards.csv` | header `Card Number,B,I,N,G,O`, RFC 4180 quoting | `index.html:461` |

## Functions and describe()

`readCalled(text, now)` (`index.html:248`), `isWin(marked, mode)` with `line`, `2lines`, `2vertical`, `blackout` (`:424`), `describe()` (`:506`); problems `save_failed`, `storage_full`, `permission_denied`, `sdk_missing`.

## Launcher manifest

`display.json`: id `Games_BingoCard`, group `Games`, sub-group `Chance`, `kind: web`, `class: artifact`, topic `APK.audio/Gui/Display/Games_BingoCard` (the window address; the page publishes nothing on it).

## Bus client and page rules

| Item | Content | Kept at |
|---|---|---|
| `APKBus.connect({clientId})` | client id `bingo-cards-<random hex>`; uses `on`, `connected`, `url`, `subscribe(topic, cb)` | `index.html:318` |
| Problems raised for the bus | `broker_unreachable`, `bus_disconnected` | `index.html:323` |
| `storage` event | a change of the draw key re-checks the cards | `index.html:295` |
| Card columns | B 1-15, I 16-30, N 31-45, G 46-60, O 61-75; free centre | `index.html:381` |
| CSV layout | five rows a card with the card number 1-3 first, one empty line after each card | `index.html:465` |

## Audit coverage

Read in full: `index.html` (without its style sheet), `display.json`, `test/rules.test.js`.

Not read: the style sheet in `index.html`, the pictures, the vendored code in `vendor/`, `README.md` and the other pages in `Documentation/`.
