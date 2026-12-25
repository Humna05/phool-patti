# Phool Patti

A puzzle game inspired by Pakistani truck art: swap and flip painted tiles until both sides of the truck match like a mirror.

**Play it:** https://humna05.github.io/phool-patti/

![A scrambled truck art panel with two peacocks](preview.png)

There are three trucks: Parrots (easy), Peacocks (medium) and Fish (hard). It works with touch, mouse or keyboard. This is an early version for testing whether the game is fun.

## How it works

- **One half is always the guide.** Only one tile of each mirrored pair is ever loose, so its partner shows what it should look like.
- **Matching compares pictures.** A tile is accepted when its pixels match the mirror image of the tile opposite.
- **Stars compare your moves with the fewest needed,** worked out from the flips and the loops of swapped tiles.
- **The artwork is drawn in code** as SVG: each panel is painted as one half, then mirrored.

## Files

| File | What it does |
|---|---|
| `src/logic.js` | Puzzle rules: shuffling, matching, fewest moves, stars |
| `src/art.js` | The trucks, panels and list of levels |
| `src/game.js` | Dragging, keyboard, sound, hints and the win scene |
| `test/logic.test.js` | Tests for the rules, including 500 shuffles of each truck |
| `build.mjs` | Packs everything into the single `index.html` that is published |

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing to install.

```
npm test
npm run build
```

Then open `index.html` in a browser. Edit the files in `src`, not `index.html`, because the build overwrites it.

## Credits

Lettering uses the [Lalezar](https://github.com/BornaIz/Lalezar) font under the SIL Open Font License (see `fonts/Lalezar-OFL.txt`).
