import { describe, expect, it } from "vitest";
import rawData from "../../public/data/english.json";
import { parseGameData } from "../data";
import { createInitialState, gameReducer, type GameAction, type GameState } from "./gameState";
import { chooseBubbleObjectId } from "./rules";

const data = parseGameData(rawData);
const cat = data.trials[0];

describe("chooseBubbleObjectId", () => {
  it.each([
    [0.59, "letter-a"],
    [0.6, "letter-e"],
    [0.61, "letter-e"],
  ])("uses the 60/40 target/foil boundary (random %s)", (value, expected) => {
    const values = [value, 0];
    expect(chooseBubbleObjectId(cat, new Set(), () => values.shift()!)).toBe(expected);
  });

  it("always offers a needed letter when a trial has no foils", () => {
    expect(chooseBubbleObjectId({ ...cat, foil_list: [] }, new Set(), () => 0.99)).toBe("letter-a");
  });
});

describe("gameReducer level flow", () => {
  const run = (state: GameState, ...actions: GameAction[]) => actions.reduce(gameReducer, state);
  const solveWord = (state: GameState): GameState => {
    const trial = state.trials[state.trialIndex];
    return trial.target_list.reduce((current, target) => run(
      current,
      { type: "spawnBubble", objectId: target.obj_id, letter: "x", now: 0 },
      { type: "popBubble", now: 0 },
      { type: "startDrag", now: 0 },
      { type: "dropLetter", position: target.pos },
    ), state);
  };

  it("shows a recap after the last word of a level and restarts after the final level", () => {
    let state = run(createInitialState(data.trials.slice(0, 2)), { type: "toggleMachine" });

    state = run(solveWord(state), { type: "completeWord" });
    expect(state.phase).toBe("wordComplete");
    state = run(state, { type: "continue" });
    expect(state).toMatchObject({ phase: "playing", trialIndex: 1, levelWords: ["cat"] });

    state = run(solveWord(state), { type: "completeWord" }, { type: "continue" });
    expect(state).toMatchObject({ phase: "levelComplete", levelWords: ["cat", "sun"] });

    state = run(state, { type: "continue" });
    expect(state).toEqual(createInitialState(state.trials));
  });
});
