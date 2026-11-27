import type { Bubble, Feedback, TrialDefinition } from "../types";
import { BUBBLE_LIFETIME_MS, DECISION_WINDOW_MS, SPAWN_INTERVAL_MS } from "./constants";
import { isCorrectDrop, isWordComplete, type FilledPositions } from "./rules";

/**
 * Pure game state machine. All timing is expressed as absolute timestamps
 * (`performance.now()` values) passed in through actions, so the reducer stays
 * deterministic and timers live only in `useGame`.
 */

export type Phase = "playing" | "wordComplete" | "levelComplete" | "gameComplete";

/**
 * The single bubble slot (DEV-BUBBLE-001). A bubble moves through:
 * empty -> floating -> revealed <-> dragging -> empty.
 * Holding a letter pauses its decision window; releasing it outside a slot
 * resumes the window with the time that was left.
 */
export type BubbleSlot =
  | { status: "empty" }
  | { status: "floating"; bubble: Bubble; expiresAt: number }
  | { status: "revealed"; bubble: Bubble; expiresAt: number }
  | { status: "dragging"; bubble: Bubble; remainingMs: number };

export interface GameState {
  trials: readonly TrialDefinition[];
  trialIndex: number;
  phase: Phase;
  machineOn: boolean;
  bubble: BubbleSlot;
  filled: FilledPositions;
  feedback: Feedback;
  feedbackId: number;
  levelWords: readonly string[];
  nextSpawnAt: number;
  lastBubbleId: number;
  completedWords: number;
  cleanWords: number;
  correctDrops: number;
  wrongDrops: number;
  wordHadWrongDrop: boolean;
}

export type GameAction =
  | { type: "toggleMachine" }
  | { type: "spawnBubble"; objectId: string; letter: string; now: number }
  | { type: "popBubble"; now: number }
  | { type: "expireBubble"; bubbleId: number }
  | { type: "startDrag"; now: number }
  | { type: "returnLetter"; now: number }
  | { type: "dropLetter"; position: number }
  | { type: "clearFeedback" }
  | { type: "completeWord" }
  | { type: "continue" };

const EMPTY_BUBBLE: BubbleSlot = { status: "empty" };

export function createInitialState(trials: readonly TrialDefinition[]): GameState {
  return {
    trials,
    trialIndex: 0,
    phase: "playing",
    machineOn: false,
    bubble: EMPTY_BUBBLE,
    filled: new Set(),
    feedback: "idle",
    feedbackId: 0,
    levelWords: [],
    nextSpawnAt: 0,
    lastBubbleId: 0,
    completedWords: 0,
    cleanWords: 0,
    correctDrops: 0,
    wrongDrops: 0,
    wordHadWrongDrop: false,
  };
}

export function currentTrial(state: GameState): TrialDefinition {
  return state.trials[state.trialIndex];
}

export function isLastTrial(state: GameState): boolean {
  return state.trialIndex >= state.trials.length - 1;
}

function startTrial(state: GameState, trialIndex: number, levelWords: readonly string[]): GameState {
  return {
    ...state,
    trialIndex,
    phase: "playing",
    bubble: EMPTY_BUBBLE,
    filled: new Set(),
    feedback: "idle",
    levelWords,
    nextSpawnAt: 0,
    wordHadWrongDrop: false,
  };
}

function continueAfterDialog(state: GameState): GameState {
  const trial = currentTrial(state);
  const nextTrial = state.trials[state.trialIndex + 1];

  if (state.phase === "wordComplete") {
    const levelEnded = !nextTrial || nextTrial.level_id !== trial.level_id;
    if (levelEnded) return { ...state, phase: "levelComplete" };
    return startTrial(state, state.trialIndex + 1, state.levelWords);
  }

  if (state.phase === "levelComplete") {
    if (!nextTrial) return { ...state, phase: "gameComplete", bubble: EMPTY_BUBBLE };
    return startTrial(state, state.trialIndex + 1, []);
  }

  if (state.phase === "gameComplete") return createInitialState(state.trials);

  return state;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  const { bubble } = state;

  switch (action.type) {
    case "toggleMachine":
      return state.machineOn
        ? { ...state, machineOn: false, bubble: EMPTY_BUBBLE, nextSpawnAt: 0 }
        : { ...state, machineOn: true, feedback: "idle" };

    case "spawnBubble": {
      if (bubble.status !== "empty") return state;
      const id = state.lastBubbleId + 1;
      return {
        ...state,
        lastBubbleId: id,
        bubble: {
          status: "floating",
          bubble: { id, objectId: action.objectId, letter: action.letter },
          expiresAt: action.now + BUBBLE_LIFETIME_MS,
        },
        nextSpawnAt: action.now + SPAWN_INTERVAL_MS,
      };
    }

    case "popBubble":
      if (bubble.status !== "floating") return state;
      return {
        ...state,
        bubble: { status: "revealed", bubble: bubble.bubble, expiresAt: action.now + DECISION_WINDOW_MS },
      };

    case "expireBubble":
      if ((bubble.status !== "floating" && bubble.status !== "revealed") || bubble.bubble.id !== action.bubbleId) {
        return state;
      }
      return { ...state, bubble: EMPTY_BUBBLE };

    case "startDrag":
      if (bubble.status !== "revealed") return state;
      return {
        ...state,
        bubble: {
          status: "dragging",
          bubble: bubble.bubble,
          remainingMs: Math.max(0, bubble.expiresAt - action.now),
        },
      };

    case "returnLetter":
      if (bubble.status !== "dragging") return state;
      return {
        ...state,
        bubble: { status: "revealed", bubble: bubble.bubble, expiresAt: action.now + bubble.remainingMs },
      };

    case "dropLetter": {
      if (bubble.status !== "dragging") return state;
      const trial = currentTrial(state);
      const correct = isCorrectDrop(trial, state.filled, action.position, bubble.bubble.objectId);
      return {
        ...state,
        bubble: EMPTY_BUBBLE,
        filled: correct ? new Set(state.filled).add(action.position) : state.filled,
        feedback: correct ? "correct" : "wrong",
        feedbackId: state.feedbackId + 1,
        correctDrops: state.correctDrops + (correct ? 1 : 0),
        wrongDrops: state.wrongDrops + (correct ? 0 : 1),
        wordHadWrongDrop: state.wordHadWrongDrop || !correct,
      };
    }

    case "clearFeedback":
      return { ...state, feedback: "idle" };

    case "completeWord": {
      const trial = currentTrial(state);
      if (state.phase !== "playing" || !isWordComplete(trial, state.filled)) return state;
      return {
        ...state,
        phase: "wordComplete",
        bubble: EMPTY_BUBBLE,
        levelWords: [...state.levelWords, trial.word],
        completedWords: state.completedWords + 1,
        cleanWords: state.cleanWords + (state.wordHadWrongDrop ? 0 : 1),
      };
    }

    case "continue":
      return continueAfterDialog(state);
  }
}
