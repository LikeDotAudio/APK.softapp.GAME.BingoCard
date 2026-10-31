# Principles — Bingo Cards

What `index.html` holds itself to, each pointed at the code that keeps it. Ecosystem laws: the monorepo's `Documentation/🏛Philosophy/Soft Apps/readme.Soft Apps.md`, cited not copied.

## Kept

* **It declares itself** (Soft Apps law 1) through `display.json`.
* **It joins the caller by contract, not by code** (law 2). Through the shell's `APKBus` it subscribes to the caller's retained `Topics.games.bingoDrawn()` and reads it with the shared contract's `parseBingoDrawn`; the cards never read the caller's page or files. With no broker, the same payload in `localStorage` joins a caller in the same browser.
* **Refusal over fabrication.** With a caller present, `cell.onclick` refuses a number the caller has not called, and `syncToCaller()` (`index.html:242`) withdraws dabs the caller no longer backs — then re-checks every card, so a BINGO! that rested on a withdrawn dab comes down.
* **The verdict follows the question.** Changing CHOOSE GAME re-runs `checkBingo()` on every card at once (`checkAll()`). The rule itself is `isWin()`, pure and tested.
* **Degrade to something useful.** No draw, a reset draw, or one older than 12 h → `calledNumbers()` (`index.html:228`) returns null and every number is dabbable: a card with no caller is still a card.
* **Exports are honest files.** `csvField()` (`index.html:468`) quotes every field (RFC 4180); `exportToCSV()` revokes its blob URL.
* **Destructive actions take deliberate effort.** `confirmReset()` asks twice before dealing new cards.

## Broken, said plainly

* Literal colours, one dark look; no two-tier tokens or alternate themes (golden rules 3, 9).
