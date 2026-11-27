# Pick or Ignore product requirements

**Status:** Stable  
**Version:** 1.0.0  
**Last updated:** 2026-11-25  
**Owner:** Curious Learning

## Purpose

Pick or Ignore is an English spelling game for early readers. The child must
decide whether a revealed letter belongs in the target word, then place it in
the correct slot.

## Users and learning objective

**PRD-USER-001:** Primary players are children learning initial English CVC and
CCVC spelling.

**PRD-LEARN-001:** Each trial creates a decision moment: pick a useful letter or
ignore a foil. Correct placement reinforces letter position and word shape.

**PRD-LEARN-002:** Levels progress from one missing letter to all letters
missing. A trial with only one missing letter reveals the other letters.

## Product scope

**PRD-GAME-001:** The player starts and stops the bubble machine with an ON/OFF
switch.

**PRD-GAME-002:** The running machine emits exactly one bubble at a time. It
does not replace an active or revealed bubble.

**PRD-GAME-003:** A bubble may be popped to reveal one English letter. The
child may drag that letter into the word area or let it disappear.

**PRD-GAME-004:** Correct placement locks the letter. Incorrect placement
removes the letter and allows play to continue.

**PRD-GAME-005:** Completion displays the finished word with positive feedback.
Completing a level shows the words completed in that level.

**PRD-DATA-001:** English trial content comes from one local JSON file.

## Content requirements

**PRD-CONTENT-001:** Three-letter targets are CVC words. When one letter is
missing, it is the vowel. When two are missing, they are the vowel and final
consonant.

**PRD-CONTENT-002:** Four-letter targets are CCVC words. Their supplied missing
letter positions follow the trial's validated target list.

**PRD-CONTENT-003:** Missing targets have a 60% selection probability when at
least one target remains. Foils have a 40% probability.

## Experience requirements

**PRD-UX-001:** The game must remain readable and operable in landscape and
narrow layouts.

**PRD-UX-002:** Sound may be muted without stopping gameplay.

**PRD-UX-003:** Loading and invalid-data states explain that the game cannot
start without exposing implementation details.

## Constraints and non-goals

**PRD-CONSTRAINT-001:** Runtime must require no network service and must use
relative local assets.

**PRD-CONSTRAINT-002:** Authentication, cloud saves, content authoring, live
publishing, and multiplayer are outside scope.

**PRD-CONSTRAINT-003:** The specification brief requests Bubble Pop assets.
No Bubble Pop assets are present in this workspace; the current original
machine and picture illustrations are placeholders pending an approved asset
handoff.

## Acceptance outcomes

**PRD-ACCEPT-001:** A child can start a level and complete a word using only
one active or revealed bubble at a time.

**PRD-ACCEPT-002:** A bubble remains available long enough for deliberate
selection, while ignored letters still expire.

**PRD-ACCEPT-003:** Correct and incorrect drops produce distinct visual and
auditory feedback.

**PRD-ACCEPT-004:** The production package starts from `file://` without a
network connection.

## Changelog

2026-11-25 — Curious Learning — Initial product requirements authored.
