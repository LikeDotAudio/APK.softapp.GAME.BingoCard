# Character — Bingo Cards

← [Repo README](../../README.md)

## What it cares about

It cares that a win is true. "A BINGO! that rested on an undabbed number is no longer one" (`index.html`, `syncToCaller`). It also works alone: "a card with no caller is still a card".

## Its voice

- "REALLY CLEAR?", "ARE YOU SURE?"
- "No caller — free dab"

## Odd choices and their reasons

- A bus message is copied into `localStorage`, so the page has one place to read.
- Each CSV field is quoted: "a card label is free text and one comma in it silently shifts every column".
