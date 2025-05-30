# Minesweeper

A Minesweeper game that runs in the browser, with the standard board sizes, custom boards and a timer.

**Play it:** https://saayan-prasad.github.io/minesweeper-game/

## How to play

Some squares hide mines. Reveal every square that doesn't. A revealed square shows how many of its
eight neighbours are mines, and a square with none around it opens up its whole empty area for you.
Your first click is always safe.

| Action | Mouse | Touch screen |
| --- | --- | --- |
| Reveal a square | Left click | Tap |
| Flag or unflag a suspected mine | Right click | Hold for a moment |
| Reveal all of a number's other neighbours once its mines are flagged | Click the number | Tap the number |

The counter on the left shows mines minus flags, and the timer on the right (minutes and seconds)
starts with your first click. Hit a mine and every mine is shown, with wrong flags crossed out.

## Boards

- **Beginner:** 9 × 9, 10 mines
- **Intermediate:** 16 × 16, 40 mines
- **Expert:** 30 × 16, 99 mines
- **Custom:** 5–30 wide and 5–24 tall, with any number of mines that leaves the 9 squares around
  your first click free

## Running it locally

The game is plain HTML, CSS and JavaScript with no build step. It uses JavaScript modules,
which browsers refuse to load from a file opened directly, so serve the folder instead:

```
python3 -m http.server
```

Then open http://localhost:8000.

## Running the tests

The game rules and the timer have tests that use Node's built-in test runner, so there is nothing
to install besides [Node.js](https://nodejs.org):

```
node --test
```

## How it's organised

| File | What it does |
| --- | --- |
| `src/game.js` | The rules: board limits, laying mines, revealing, flags, chording, winning and losing. No page code. |
| `src/timer.js` | The stopwatch. No page code. |
| `src/ui.js` | Draws the board, counters and status line, and turns clicks, right clicks and long presses into moves. |
| `src/main.js` | Connects the rules and the timer to the page. |
| `test/` | Tests for `game.js` and `timer.js`. |
| `favicon.svg` | The icon shown in the browser tab. |
