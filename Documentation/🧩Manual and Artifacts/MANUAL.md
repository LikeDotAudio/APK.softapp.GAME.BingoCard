# Bingo Cards — player manual

← [Repo README](../../README.md)

## Purpose

The page gives a player three bingo cards. With a caller, you can mark only called numbers.

## Before you start

- Open the game from the OS **Games** menu, or open `index.html` in a browser.
- To follow a caller, open the Bingo Caller in the same browser, or connect both to the broker.

## The screen

![Three bingo cards with no caller](../%F0%9F%93%B8Shots/bingo-cards.png)

The top bar has **CHOOSE GAME**, **Export to Sheets** and the caller state. Below are three 5 by 5 cards and **NEW GAME**. The centre cell is free.

## Play

1. Select the game in **CHOOSE GAME**.
2. Press a number to mark it.
3. Press the number again to remove the mark.
4. Look for the **BINGO!** tag on a card.

The games are: one line, two horizontal lines, two vertical lines, full house.

## Export and new cards

1. Press **Export to Sheets** to get a CSV file.
2. Press **NEW GAME** three times to get new cards.

CAUTION: A reload also gives new cards.

## Troubleshooting

| Problem | Cause | Action |
|---|---|---|
| A number flashes and stays clear | The caller did not call it | Wait for the call. |
| "No caller — free dab" | No live draw | Start the caller, or play without it. |
| A mark disappears | The caller reset, or did not call that number | Look at the board of the caller. |
| `save_failed` on export | The window blocks downloads | Open the page in its own tab. |

## Limits

- There are always three cards.
- The cards are not saved.
- The export makes a file. It does not connect to Google Sheets.
