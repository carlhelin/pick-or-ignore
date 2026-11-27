import type { TrialDefinition } from "../types";
import { TARGET_PROBABILITY } from "./constants";

/** Positions of the word that the player has already filled correctly. */
export type FilledPositions = ReadonlySet<number>;

export interface Slot {
  position: number;
  /** Letter shown in the slot, or `undefined` while it is still open. */
  letter: string | undefined;
  isTarget: boolean;
}

function pickOne<T>(items: readonly T[], random: () => number): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

/** Target object IDs whose positions are still open. */
function neededObjectIds(trial: TrialDefinition, filled: FilledPositions): string[] {
  return trial.target_list
    .filter(({ pos }) => !filled.has(pos))
    .map(({ obj_id }) => obj_id);
}

export function isWordComplete(trial: TrialDefinition, filled: FilledPositions): boolean {
  return neededObjectIds(trial, filled).length === 0;
}

/**
 * Chooses the object for the next bubble (DEV-STATE-003). A needed letter is
 * used with TARGET_PROBABILITY, otherwise a foil. Trials without foils always
 * use a needed letter. Returns `undefined` when the word is already complete.
 */
export function chooseBubbleObjectId(
  trial: TrialDefinition,
  filled: FilledPositions,
  random: () => number,
): string | undefined {
  const needed = neededObjectIds(trial, filled);
  if (needed.length === 0) return undefined;
  const useNeeded = trial.foil_list.length === 0 || random() < TARGET_PROBABILITY;
  return pickOne(useNeeded ? needed : trial.foil_list, random);
}

/** DEV-STATE-004: a drop succeeds only on an open slot that expects this object. */
export function isCorrectDrop(
  trial: TrialDefinition,
  filled: FilledPositions,
  position: number,
  objectId: string,
): boolean {
  if (filled.has(position)) return false;
  return trial.target_list.some((target) => target.pos === position && target.obj_id === objectId);
}

/** Builds the visible letter slots. Starting and filled positions show their letter. */
export function buildSlots(trial: TrialDefinition, filled: FilledPositions): Slot[] {
  const targetPositions = new Set(trial.target_list.map(({ pos }) => pos));
  return Array.from(trial.word, (wordLetter, position) => {
    const isTarget = targetPositions.has(position);
    const visible = !isTarget || filled.has(position);
    return { position, letter: visible ? wordLetter : undefined, isTarget };
  });
}
