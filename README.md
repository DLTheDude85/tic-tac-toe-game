# Tic Tac Toe

> Play X against a computer opponent that wins when it can and blocks when it must.

![Tic Tac Toe screenshot](screenshot.webp)

**Play it live:** <https://devinleetech.com/games/tic-tac-toe/index.html>  
Part of my [browser games collection](https://devinleetech.com/games.html) · Category: Quick classics · Build level: Beginner

## How to play

- You are **X** and the computer is **O**. Click, tap or use the keyboard to place a mark.
- Get three in a row (across, down or diagonally) to win.
- The player and the computer take turns going first each time you press **Play Again**.

## Features

- Computer opponent: takes a winning move if it has one, blocks yours if it has to, otherwise picks a random open square
- Short "thinking" pause so the computer's move feels natural
- Scoreboard for your wins, the computer's wins and ties, with a **Reset Scores** button
- Works with mouse, touch or keyboard

## What I built and what it shows

- Wrote the win/block/random computer logic as small, readable functions instead of a big nested `if`.
- Stored the board as a flat 9-item array and checked the eight winning lines from a list.
- Made the game fully playable by keyboard as well as by mouse and touch.

## Tech

The board is built from normal HTML elements and styled with CSS, so it stays sharp at any size. There are no images, libraries or build steps. It is a static site: no server, no build step and no external libraries, so it runs from any static host (I use GitHub and Cloudflare Pages).

## Files

```text
index.html  Page layout and scoreboard
style.css   All styling
script.js   Game rules, computer player, scoreboard
```

## Run it on your own computer

Open `index.html` in a browser. Nothing else is needed. (Optional: run `python3 -m http.server 8000` in this folder and open <http://localhost:8000/index.html>.)

## Customising

`COMPUTER_DELAY` at the top of `script.js` sets how long the computer "thinks" (in milliseconds). Each file starts with comments explaining how it is organised.

## Saved data

None. The scoreboard lasts until you reload the page or press Reset Scores. If the browser blocks storage (for example in private mode) the game still works, it just won't remember anything.

## Notes

- The **Back to Games** link in `index.html` points to `../../games.html`, the Games page of my website. If you run this folder on its own, change or remove that link.
- Works with mouse, touch and keyboard where the game allows it, on both phones and desktops.
