# GAME.BingoCard — Bingo Cards

> 🎟️ Three 5×5 bingo cards in one HTML file: click to dab, four win conditions, CSV export.
> The card half of a game whose caller is [`GAME.bingo`](../GAME.bingo/README.md); with the
> caller open on the same origin, only called numbers can be dabbed.

| | |
|---|---|
| **Launcher id** | `Games_BingoCard` (`display.json`) |
| **Launcher tile** | Games → Chance, "Bingo Cards", 🎟️ |
| **Served path** | `APK:Softapps/GAMES/GAME.BingoCard/index.html` |
| **On disk** | `PODS/POD.THIN/Softapps/GAMES/GAME.BingoCard/` (its own git repo, a submodule of the Softapps tree) |
| **Code** | `index.html` — inline CSS and script, no build, no dependencies, no network calls |

---

## What it does

Everything below is in `index.html`.

- **Three cards**, always (`initGame()`). Each column draws five distinct numbers from its range —
  B 1–15, I 16–30, N 31–45, G 46–60, O 61–75 — laid top to bottom. The centre cell is a
  pre-dabbed free space labelled `FREE 0993`.
- **Dab** by clicking a cell; clicking again un-dabs it.
- **Win check** after every dab, per card, by the `CHOOSE GAME` selector:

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

The page reads `localStorage['apk.games.bingo.drawn']`, the draw order `GAME.bingo` writes after
every draw:

- **Key absent** — the status line reads `No caller — free dab` and any number can be dabbed.
- **Key present** — the status reads `Caller: n of 75 drawn`; clicking an uncalled number flashes
  it (`not-called`) and does not dab it.
- On a `storage` event for that key (which only fires in *other* tabs — the caller in one tab,
  the cards in another), `syncToCaller()` un-dabs anything the caller has not called.

Both pages must be served from the **same origin** for this to work. There is no MQTT, no HTTP
API and no server-side state; the `topic` in `display.json` (`APK.audio/Gui/Display/Games_BingoCard`)
is the launcher's address for the tile, and the page neither publishes nor subscribes.

---

## Run it

No build step.

```sh
# from PODS/POD.THIN/Softapps/GAMES, so cards and caller share one origin
python3 -m http.server 8000
# cards:  http://localhost:8000/GAME.BingoCard/index.html
# caller: http://localhost:8000/GAME.bingo/index.html
```

In the bench the page is served from the images that bake `PODS/POD.THIN/Softapps`
(`WEB.Frontend-Assets` and the Storage-Portal on :8080); an edit reaches them only after
`PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh WEB.Frontend-Assets` and
`… up-stack.sh DATABASE.server.SQL`.

## Test it

There are no automated tests in this repo. Checked by hand in headless Chrome on 2026-10-30
alongside `GAME.bingo`: after one draw the cards read `Caller: 1 of 75 drawn`, an uncalled
number stays un-dabbed, and removing the key returns to `No caller — free dab`.

---

## Philosophy

What this page actually does, in the ecosystem's vocabulary
(`Documentation/🏛Philosophy/Soft Apps/readme.Soft Apps.md`, `Documentation/🏛Philosophy/Doctrine/`):

- **It declares itself.** `display.json` carries the ten launcher keys including `topic`.
- **Refusal over fabrication, in miniature.** With a caller present, the card will not record a
  dab the caller cannot back: `cell.onclick` refuses an uncalled number and `syncToCaller()`
  withdraws dabs the caller no longer backs (`index.html`).
- **Degrade to something useful, not to nothing.** When the key is absent, `calledNumbers()`
  returns `null` and every number is dabbable — the comment beside `DRAWN_KEY` says "a card with
  no caller is still a card".
- **One shared name is the contract.** The cards never read the caller's code or files; they read
  one key, `apk.games.bingo.drawn`, and both pages carry a comment naming the other as the
  reason it must not change.
- **Exports are honest files.** `csvField()` quotes every field so free text cannot shift
  columns; `exportToCSV()` revokes its blob URL after use.
- **Destructive actions take deliberate effort.** `confirmReset()` asks twice before dealing new
  cards.

## Loose ends

Known defects, present tense, in `index.html`:

- `syncToCaller()` removes dabs but does not re-run `checkBingo()`, so a card keeps showing
  `BINGO!` after the caller's draw no longer supports it (reproduced: tag stays `block` with one
  cell left marked).
- "Any 1 Line" ignores diagonals; `checkBingo()` counts rows and columns only.
- Changing `CHOOSE GAME` does not re-check the cards; the tag updates only on the next dab.
- The free space reads `FREE 0993`; nothing in the repo says what `0993` is, and it is exported
  into the CSV.
- The join is `localStorage`, not the bus, so caller and cards only meet inside one browser on
  one origin — Soft Apps law 2 ("the bus is the only door out") is not followed here.

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 2/2 since 2026-10-30 12:51 EDT — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
