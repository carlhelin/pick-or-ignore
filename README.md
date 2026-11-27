# Pick or Ignore

An offline React + TypeScript spelling game based on the supplied specification
brief. A child starts the bubble machine, pops a bubble, and drags the revealed
letter into a matching slot. The machine presents one bubble at a time. Each
bubble remains available for 4000 ms; a revealed letter remains available for
3000 ms.

Product behavior and verification are defined in
[`docs/specs/`](docs/specs/README.md).

## Run

```powershell
pnpm install
pnpm dev
```

Development loads `public/data/english.json` with `XMLHttpRequest`. The
production build embeds the validated English data into `index.html` for
desktop-browser `file://` launches, where XHR file access may be blocked.
`pnpm build` emits the standalone game to `dist/`.

Word illustrations live in `src/assets/illustrations/` as individual SVG
files. Register a new illustration in `src/components/WordPicture.tsx` before
referencing it from a trial's `image` field.

After the final level, a celebration screen shows completed words, wrong drops,
drop accuracy, and clean words completed without a mistake. Ratings are "Great!"
for 10 or more clean words, "Good try!" for 6 to 9, and "Keep practicing!"
below 6.

## Code layout

- `src/game/constants.ts`: timing and probability values from the DEVSPEC.
- `src/game/rules.ts`: pure trial rules (bubble choice, drop validity, slots).
- `src/game/gameState.ts`: pure reducer for the bubble and trial state machine.
- `src/game/useGame.ts`: hook that owns every timer and plays feedback sound.
- `src/components/`: presentational React components.
- `src/data.ts`: loads and validates `english.json`.

## Validate

```powershell
pnpm test
pnpm build
```

The data file follows the specification's `objects`, `target_list`,
`starting_list`, and `foil_list` model. Trials progress from one missing vowel
through fully missing three-letter CVC words, then four-letter CCVC words.