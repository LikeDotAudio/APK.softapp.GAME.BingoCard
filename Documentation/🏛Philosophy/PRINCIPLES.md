# Principles — Bingo Cards

What `index.html` holds itself to, each pointed at the code that keeps it. Ecosystem laws: the monorepo's `Documentation/🏛Philosophy/Soft Apps/readme.Soft Apps.md`, cited not copied.

## Kept

* **It declares itself** (Soft Apps law 1) through `display.json`.
* **It joins the caller by topic, not by code** (law 2). `joinBus()` (`index.html:270`) subscribes to the caller's retained `APK.audio/Games/Bingo/Drawn`; the cards never read the caller's page or files. With no broker, the same payload in `localStorage` joins a caller in the same browser.
* **Refusal over fabrication.** With a caller present, `cell.onclick` refuses a number the caller has not called, and `syncToCaller()` (`index.html:242`) withdraws dabs the caller no longer backs — then re-checks every card, so a BINGO! that rested on a withdrawn dab comes down.
* **The verdict follows the question.** Changing CHOOSE GAME re-runs `checkBingo()` on every card at once (`checkAll()`, `index.html:257`).
* **Degrade to something useful.** No draw, a reset draw, or one older than 12 h → `calledNumbers()` (`index.html:228`) returns null and every number is dabbable: a card with no caller is still a card.
* **Exports are honest files.** `csvField()` (`index.html:462`) quotes every field (RFC 4180); `exportToCSV()` revokes its blob URL.
* **Destructive actions take deliberate effort.** `confirmReset()` asks twice before dealing new cards.

## Broken, said plainly

* "Any 1 Line" ignores diagonals: `checkBingo()` counts rows and columns only.
* The free space reads `FREE 0993` and is exported into the CSV; nothing in the repo says what `0993` is.
* Literal colours, one dark look; no two-tier tokens or alternate themes (golden rules 3, 9).
