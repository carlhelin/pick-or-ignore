# Pick or Ignore user-interface specification

**Status:** Active  
**Version:** 1.2.0  
**Last updated:** 2026-11-25  
**Owner:** Curious Learning

UISPEC implements the observable experience in the PRD and behavior in
`DEVSPEC.md`. DEVSPEC wins on timing and state rules.

## Screen structure

**UI-LAYOUT-001:** The primary screen contains a compact header, bubble-machine
zone, picture/word zone, and completion overlay. It fills the mobile viewport.

**UI-LAYOUT-002:** All viewport sizes use a vertical stack: illustration and
spelling UI first, bubble-machine zone second. The page respects notch safe
areas and scrolls when both zones cannot fit.

**UI-LAYOUT-003:** Header actions show the current level and sound toggle.

**UI-LAYOUT-004:** Touch controls must be at least 44 CSS pixels. Letter slots
and bubble controls remain usable in a 844×390 landscape viewport.

## Machine and bubbles

**UI-MACHINE-001:** A labeled ON/OFF rocker controls the machine. The machine
uses a transparent bubble chamber, output nozzle, and solid control base.
The rocker position and machine state remain synchronized.

**UI-MACHINE-002:** Exactly one bubble is rendered. The bubble rises for
4000 ms with a highlight and remains clickable during that period.

**UI-MACHINE-003:** Popping replaces the bubble with one large letter tile.
The tile includes a 3000 ms shrinking decision timer. The timer pauses while
the tile is held (DEV-BUBBLE-005).

**UI-MACHINE-004:** While dragging, the letter follows the pointer, scales
slightly, and disables pointer interception on its own visual element.

## Word area

**UI-WORD-001:** The picture panel shows only the target illustration and
exposes an accessible image label. It has no visible reading caption.

**UI-WORD-002:** One slot renders for every word position. Starting letters
are solid. Missing letters use a dashed empty style and `?`.

**UI-WORD-003:** A successful drop locks the letter into its slot and flashes
the slots green. An incorrect drop flashes them red.

**UI-WORD-004:** Progress and trial counters are not displayed during play.
Completion feedback is limited to the completion dialog.

## Status text

| State | Visible instruction |
|---|---|
| Correct drop | Screen-reader-only: “Correct.” |
| Wrong drop | Screen-reader-only: “Try again.” |

**UI-STATUS-001:** Gameplay instructions are conveyed visually and by
interaction affordances. Correct and wrong feedback remains in a polite,
screen-reader-only live region.

## Completion and recap

**UI-COMPLETE-001:** Trial completion opens a modal with “Great spelling!” and
the completed word. The action is “Next word.”

**UI-COMPLETE-002:** Level completion opens a modal listing unique completed
words. The action is “Next level” or “Play again” at the end of the game.

**UI-COMPLETE-003:** The modal action button receives focus when the modal
opens.

**UI-COMPLETE-004:** The final celebration shows completed words, clean words,
wrong drops, and drop accuracy. It rates 10 or more clean words as "Great!",
6 to 9 as "Good try!", and fewer than 6 as "Keep practicing!".

**UI-COMPLETE-005:** The final celebration action is "Play again" and resets all
score statistics.

## Accessibility

**UI-A11Y-001:** Controls use visible focus rings and accessible names.

**UI-A11Y-002:** Bubble, drag letter, slots, status, and sound state must be
discoverable without relying only on color.

**UI-A11Y-003:** Gameplay feedback must remain understandable when audio is
muted or unavailable.

## Visual system

**UI-VISUAL-001:** Use friendly rounded geometry, cool blue machine colors,
warm letter colors, high-contrast dark text, and a light sky/green background.

**UI-VISUAL-002:** The current visual assets are original placeholders, as
recorded in PRD-CONSTRAINT-003. They may be replaced only through an approved
asset update.

## Changelog

2026-11-25 — Curious Learning — Paused decision timer while dragging; focused completion action.

2026-11-25 — Curious Learning — Reworked the screen and machine for phone landscape use.
2026-11-25 — Curious Learning — Initial user-interface specification authored.
