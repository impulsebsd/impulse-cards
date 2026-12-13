# Impulse Cards

**Impulse Cards** is a roguelike poker deckbuilder. Play hands, bend a deck around Jokers and consumables, and clear eight antes — then keep going.

**Play online:** https://impulsebsd.github.io/impulse-cards/

Remastered from [krunked-fpv/krunked-cards](https://github.com/krunked-fpv/krunked-cards).

## What's different

- Sacred-geometry art, drawn at high resolution: Sri Yantra and Flower of Life card backs, frames, suits, and table, in deep indigo, gold leaf, and ivory.
- **Impulse** — a charge meter. Scored cards fill it, repeating a hand fills it faster, and discarding bleeds it. At 100 the hand erupts for X1.5 Mult and $2.
- A first-run tutorial, saved settings, and continue-run support in this browser.
- Touch targets sized for phones, plus the existing mouse, keyboard, and gamepad controls.

## Quick start

```bash
npm install
npm run play
```

Open `http://localhost:4173`. On a phone, add it to the home screen for fullscreen play. Press `F9` in development for the playtest drawer.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run play` | Game on `http://localhost:4173` |
| `npm run typecheck` | Strict TypeScript check |
| `npm run test` | Vitest |
| `npm run verify` | Typecheck, tests, asset gate, and simulation soak |
| `npm run build` | Production bundle in `dist/` |

Pushes to `main` build that bundle and deploy it to GitHub Pages with `actions/deploy-pages`.

## Controls

- **Mouse / touch:** tap cards to select, drag to reorder, swipe down to clear a selection.
- **Keyboard:** `Space` play, `D` discard, `R` / `S` sort, `Esc` pause, `I` run info.
- **Gamepad:** stick or d-pad to move, `A` confirm, `B` cancel, `X` play, `Y` discard.
