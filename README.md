# GAME.BingoCard — Bingo Cards

> 🎟️ Three 5×5 bingo cards in one HTML file: click to dab, four win conditions, CSV export.
> The card half of a game whose caller is [`GAME.bingo`](../GAME.bingo/README.md); with the
> caller running — over the bus, or in the same browser — only called numbers can be dabbed.

| | |
|---|---|
| **Launcher id** | `Games_BingoCard` (`display.json`) |
| **Launcher tile** | Games → Chance, "Bingo Cards", 🎟️ |
| **Served path** | `APK:Softapps/GAMES/GAME.BingoCard/index.html` |
| **On disk** | `PODS/POD.THIN/Softapps/GAMES/GAME.BingoCard/` (its own git repo, a submodule of the Softapps tree) |
| **Code** | `index.html` — inline CSS and script, no build; talks only to the bench broker, when there is one |
| **Wiki** | [Documentation/README.md](Documentation/README.md) — principles, architecture, delivery |

---

## What it does

Everything below is in `index.html`.

- **Three cards**, always (`initGame()`). Each column draws five distinct numbers from its range —
  B 1–15, I 16–30, N 31–45, G 46–60, O 61–75 — laid top to bottom. The centre cell is a
  pre-dabbed free space labelled `FREE 0993`.
- **Dab** by clicking a cell; clicking again un-dabs it.
- **Win check** after every dab, every caller update and every change of the `CHOOSE GAME`
  selector, per card:

  | Option | Wins when |
  |---|---|
  | Any 1 Line | any full row or full column (diagonals do not count) |
  | Two Horizontal Lines | two or more full rows |
  | Two Vertical Lines | two or more full columns |
  | Full House (Blackout) | all five rows full |

  A winning card shows a `BINGO!` tag.
- **Export to Sheets** downloads `anthony_bingo_cards.csv`: header `Card Number,B,I,N,G,O`, five
  rows per card, a blank line between cards, every field quoted (RFC 4180, `csvField()`). It
  writes a file; it does not talk to Google Sheets.
- **NEW GAME** needs three presses (`REALLY CLEAR?`, `ARE YOU SURE?`, then it deals three new
  cards).

Cards are not saved; a reload deals new ones.

### Joining the caller

The caller ([`GAME.bingo`](../GAME.bingo/README.md)) publishes its draw, `{"drawn":[…],"at":<ms>}`,
retained on `APK.audio/Games/Bingo/Drawn`; this page subscribes (same broker choice as the caller)
and mirrors each message into `localStorage['apk.games.bingo.drawn']`, which a caller in the same
browser also writes when there is no broker.

- **No draw** (none yet, reset, older than 12 h) — `No caller — free dab`; any number can be dabbed.
- **A draw** — `Caller: n of 75 drawn`; an uncalled number flashes (`not-called`) and is not dabbed.
- Every update un-dabs anything the caller has not called and re-checks every card.

---

## Run it

No build step.

```sh
# from PODS/POD.THIN/Softapps/GAMES, so cards and caller share one origin
python3 -m http.server 8000
# cards:  http://localhost:8000/GAME.BingoCard/index.html
# caller: http://localhost:8000/GAME.bingo/index.html
```

In the bench the page is served from the web-static image (`WEB.Frontend-Assets`); an edit
reaches it only after `PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh WEB.Frontend-Assets`. See
[Delivery](Documentation/🌍Publishing/DELIVERY.md).

## Test it

There are no automated tests in this repo. The headless-Chrome checks run on 2026-10-30 are listed
in [Delivery](Documentation/🌍Publishing/DELIVERY.md).

---

## Philosophy

The principles this page keeps, each pointed at its code, are in
[Documentation/🏛Philosophy/PRINCIPLES.md](Documentation/🏛Philosophy/PRINCIPLES.md): it declares
itself, joins the caller by topic, refuses dabs the caller cannot back and withdraws a BINGO! that
no longer stands, degrades to free dab, and writes honest CSV.

## Loose ends

- "Any 1 Line" ignores diagonals; `checkBingo()` counts rows and columns only.
- The free space reads `FREE 0993`; nothing in the repo says what `0993` is, and it is exported
  into the CSV.

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 2/2 since 2026-10-30 12:51 EDT — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
