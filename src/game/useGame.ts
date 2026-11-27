import { useEffect, useMemo, useReducer, useRef } from "react";
import { playFeedback } from "../audio";
import type { GameData } from "../types";
import { FEEDBACK_DISPLAY_MS, WORD_COMPLETE_DELAY_MS } from "./constants";
import { createInitialState, currentTrial, gameReducer } from "./gameState";
import { chooseBubbleObjectId, isCorrectDrop, isWordComplete } from "./rules";

const now = () => performance.now();

interface UseGameOptions {
  data: GameData;
  random: () => number;
  muted: boolean;
}

/**
 * Connects the pure game reducer to the browser: it owns every timer
 * (spawning, expiry, feedback, completion) and plays feedback sounds.
 */
export function useGame({ data, random, muted }: UseGameOptions) {
  const [state, dispatch] = useReducer(gameReducer, data.trials, createInitialState);
  const trial = currentTrial(state);
  const { bubble, filled, machineOn, phase, nextSpawnAt, feedback, feedbackId } = state;

  const randomRef = useRef(random);
  randomRef.current = random;

  const objectsById = useMemo(
    () => new Map(data.objects.map((object) => [object.object_id, object])),
    [data],
  );

  // Spawn the next bubble once the slot is free and the cadence allows it.
  useEffect(() => {
    if (!machineOn || phase !== "playing" || bubble.status !== "empty") return;

    const spawn = () => {
      const objectId = chooseBubbleObjectId(trial, filled, randomRef.current);
      const object = objectId === undefined ? undefined : objectsById.get(objectId);
      if (object) dispatch({ type: "spawnBubble", objectId: object.object_id, letter: object.letter, now: now() });
    };

    const delay = nextSpawnAt - now();
    if (delay <= 0) {
      spawn();
      return;
    }
    const timer = window.setTimeout(spawn, delay);
    return () => window.clearTimeout(timer);
  }, [bubble.status, filled, machineOn, nextSpawnAt, objectsById, phase, trial]);

  // Expire an ignored bubble or an unused revealed letter. Dragging pauses this.
  useEffect(() => {
    if (bubble.status !== "floating" && bubble.status !== "revealed") return;
    const bubbleId = bubble.bubble.id;
    const timer = window.setTimeout(
      () => dispatch({ type: "expireBubble", bubbleId }),
      Math.max(0, bubble.expiresAt - now()),
    );
    return () => window.clearTimeout(timer);
  }, [bubble]);

  useEffect(() => {
    if (feedback === "idle") return;
    const timer = window.setTimeout(() => dispatch({ type: "clearFeedback" }), FEEDBACK_DISPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [feedback, feedbackId]);

  useEffect(() => {
    if (phase !== "playing" || !isWordComplete(trial, filled)) return;
    const timer = window.setTimeout(() => dispatch({ type: "completeWord" }), WORD_COMPLETE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [filled, phase, trial]);

  const actions = {
    toggleMachine: () => dispatch({ type: "toggleMachine" }),
    popBubble: () => dispatch({ type: "popBubble", now: now() }),
    startDrag: () => dispatch({ type: "startDrag", now: now() }),
    returnLetter: () => dispatch({ type: "returnLetter", now: now() }),
    dropLetter: (position: number) => {
      if (bubble.status !== "dragging") return;
      const correct = isCorrectDrop(trial, filled, position, bubble.bubble.objectId);
      playFeedback(correct ? "correct" : "wrong", muted);
      dispatch({ type: "dropLetter", position });
    },
    continueGame: () => dispatch({ type: "continue" }),
  };

  return { state, trial, actions };
}
