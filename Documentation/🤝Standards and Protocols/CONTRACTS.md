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
