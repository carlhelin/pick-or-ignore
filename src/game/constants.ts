/**
 * Behavioral constants. Values are defined in docs/specs/DEVSPEC.md and must
 * stay in sync with that document.
 */

/** DEV-TIME-001: minimum time between two bubble spawns. */
export const SPAWN_INTERVAL_MS = 4000;

/** DEV-TIME-002: how long an unpopped bubble stays on screen. */
export const BUBBLE_LIFETIME_MS = 4000;

/** DEV-TIME-003: how long a revealed letter waits for the player. */
export const DECISION_WINDOW_MS = 3000;

/** DEV-TIME-004: how long correct/wrong feedback stays visible. */
export const FEEDBACK_DISPLAY_MS = 650;

/** Pause between the last correct drop and the completion dialog. */
export const WORD_COMPLETE_DELAY_MS = 300;

/** DEV-ODDS-001: chance that a bubble holds a still-needed letter. */
export const TARGET_PROBABILITY = 0.6;
