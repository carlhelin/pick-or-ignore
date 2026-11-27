# Pick or Ignore development specification

**Status:** Active  
**Version:** 1.1.0  
**Last updated:** 2026-11-25  
**Owner:** Curious Learning

## Runtime and source-of-truth behavior

**DEV-RUNTIME-001:** The application is a React and TypeScript client built by
Vite. It uses only local resources after build.

**DEV-RUNTIME-002:** The game loads `./data/english.json` with
`XMLHttpRequest` for HTTP launches. A production `file://` launch must use
English data embedded in `index.html` because desktop browsers may block XHR
from file origins.

**DEV-RUNTIME-003:** The production entry must be a non-module IIFE script with
a relative path so `dist/index.html` can run from `file://`.

## Behavioral constants

| ID | Constant | Value |
|---|---:|---:|
| DEV-TIME-001 | Bubble spawn cadence | 4000 ms |
| DEV-TIME-002 | Active bubble lifetime | 4000 ms |
| DEV-TIME-003 | Revealed-letter decision window | 3000 ms |
| DEV-TIME-004 | Feedback display | 650 ms |
| DEV-ODDS-001 | Needed-letter probability | 0.60 |
| DEV-ODDS-002 | Foil probability | 0.40 |

**DEV-BUBBLE-001:** At most one bubble or revealed letter exists at a time.

**DEV-BUBBLE-002:** Spawn attempts occur every 4000 ms from the previous
spawn. A new bubble appears only after the previous bubble was ignored, popped
and resolved, or timed out. If resolution finishes early, the next bubble waits
until the 4000 ms cadence allows it.

**DEV-BUBBLE-003:** Popping removes the active bubble and starts the revealed
letter's 3000 ms decision window.

**DEV-BUBBLE-004:** A revealed letter that receives no valid drag expires and
disappears. The machine remains on and emits the next bubble afterward.

**DEV-BUBBLE-005:** Holding (dragging) a revealed letter pauses its decision
window. Releasing it away from every slot, or a cancelled pointer, returns the
letter to the stage and resumes the window with the time that was left. The
visual timer pauses with it.

## Data contract

The root JSON object contains `objects` and `trials`.

```json
{
  "objects": [
    { "object_id": "letter-a", "letter": "a" }
  ],
  "trials": [
    {
      "trial_id": 1,
      "level_id": 1,
      "word": "cat",
      "word_type": "CVC",
      "number_missing": 1,
      "target_list": [{ "pos": 1, "obj_id": "letter-a" }],
      "starting_list": [
        { "pos": 0, "obj_id": "letter-c" },
        { "pos": 2, "obj_id": "letter-t" }
      ],
      "foil_list": ["letter-e", "letter-i"],
      "image": "cat"
    }
  ]
}
```

**DEV-DATA-001:** Every `object_id` and level/trial pair must be unique.

**DEV-DATA-002:** Letters must be one lowercase English character. Words must
match their declared CVC or CCVC shape and length.

**DEV-DATA-003:** Every word position must appear exactly once across the
starting and target lists. Each object referenced by a trial must exist and
match the letter at its declared position.

**DEV-DATA-004:** `number_missing` equals `target_list.length`.

**DEV-DATA-006:** All trials of one level are listed together, so a level
ends exactly when the next trial has a different `level_id`.

**DEV-DATA-005:** Invalid JSON, unknown references, duplicate positions, invalid
word shapes, or incomplete position coverage rejects the complete game data and
shows the error state.

## Selection and trial state

**DEV-STATE-001:** Initial trial state contains the machine off, no bubble, and
no filled targets.

**DEV-STATE-002:** The power switch toggles the machine between ON and OFF.
Switching OFF cancels an active or revealed bubble without changing letters
already locked in slots.

**DEV-STATE-003:** Target candidates include only unfilled target positions.
The source list is selected with 60/40 probability, then one object is chosen
uniformly from that list. A trial with an empty `foil_list` always uses the
target list.

**DEV-STATE-004:** A drop succeeds only when the target position is open and
the revealed `object_id` matches the target at that position. A drop on any
other slot is wrong and removes the letter. A release outside every slot is
not a drop (DEV-BUBBLE-005).

**DEV-STATE-005:** A successful drop writes one immutable slot update. When all
target slots are filled, the trial becomes complete after success feedback.

**DEV-STATE-006:** The next trial resets transient bubble, drag, feedback, and
filled-target state.

**DEV-STATE-007:** The final trial in a level shows a recap of unique completed
words. Continuing enters the next level or the final game celebration after the
final level.

**DEV-STATE-008:** The final summary tracks completed words, correct drops, wrong
drops, and clean words completed without a wrong drop. Accuracy is correct drops
divided by all letter drops. Ignored or expired bubbles do not count as drops.

**DEV-STATE-009:** Final ratings use clean words: 10 or more is "Great!",
6 to 9 is "Good try!", and fewer than 6 is "Keep practicing!". Play again
returns to the initial state without reloading the page.

## Media and feedback

**DEV-MEDIA-001:** Current illustrations and machine art are inline local SVG.
The build has no external font, CDN, image, or audio request.

**DEV-MEDIA-002:** Feedback sound uses Web Audio oscillators. Mute must prevent
sound creation without disabling visual feedback or gameplay.

**DEV-MEDIA-003:** Feedback errors are logged and must not interrupt the game.

## Error handling and accessibility

**DEV-ERROR-001:** Data-load failures produce a role `alert` state with a
child-friendly message. Technical details are logged to the console only.

**DEV-A11Y-001:** Controls expose accessible names. Letter slots expose their
position and current value. Status text uses a live region.

**DEV-A11Y-002:** Motion is limited to decorative gameplay animation, and
correct/wrong feedback animations are removed when reduced motion is
requested.

## Source layout

**DEV-CODE-001:** Source is split by responsibility:

| Path | Responsibility |
|---|---|
| `src/game/constants.ts` | Behavioral constants from this document. |
| `src/game/rules.ts` | Pure trial rules: bubble choice, drop validity, slots. |
| `src/game/gameState.ts` | Pure reducer for the bubble and trial state machine. |
| `src/game/useGame.ts` | React hook that owns all timers and feedback sound. |
| `src/components/` | Presentational components. |
| `src/data.ts` | Data loading and validation. |

CSS animation durations come from the TypeScript constants through the
`--bubble-lifetime` and `--decision-window` custom properties.

## Build

**DEV-BUILD-001:** `pnpm test` must pass before `pnpm build`.

**DEV-BUILD-002:** `pnpm build` runs strict TypeScript checking, produces IIFE
JavaScript, and copies public game data into `dist/data/english.json`.

## Changelog

2026-11-25 — Curious Learning — Drag pauses the decision window; release outside slots returns the letter; empty foil lists; grouped levels; in-place restart; source layout.

2026-11-25 — Curious Learning — Added embedded data fallback for file-origin desktop launches.
2026-11-25 — Curious Learning — Initial development specification authored.
