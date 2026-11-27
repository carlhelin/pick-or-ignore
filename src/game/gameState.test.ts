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

  it("shows a recap, final score, and restarts after the final level", () => {
    let state = run(createInitialState(data.trials.slice(0, 2)), { type: "toggleMachine" });

    state = run(solveWord(state), { type: "completeWord" });
    expect(state.phase).toBe("wordComplete");
    state = run(state, { type: "continue" });
    expect(state).toMatchObject({ phase: "playing", trialIndex: 1, levelWords: ["cat"] });

    state = run(solveWord(state), { type: "completeWord" }, { type: "continue" });
    expect(state).toMatchObject({ phase: "levelComplete", levelWords: ["cat", "sun"] });

    state = run(state, { type: "continue" });
    expect(state).toMatchObject({
      phase: "gameComplete",
      completedWords: 2,
      cleanWords: 2,
      correctDrops: 2,
      wrongDrops: 0,
    });

    state = run(state, { type: "continue" });
    expect(state).toEqual(createInitialState(state.trials));
  });

  it("tracks wrong drops and excludes dirty words from the clean-word score", () => {
    let state = createInitialState(data.trials.slice(0, 1));
    state = run(
      state,
      { type: "spawnBubble", objectId: "letter-e", letter: "e", now: 0 },
      { type: "popBubble", now: 0 },
      { type: "startDrag", now: 0 },
      { type: "dropLetter", position: 1 },
    );
    state = run(solveWord(state), { type: "completeWord" });

    expect(state).toMatchObject({
      completedWords: 1,
      cleanWords: 0,
      correctDrops: 1,
      wrongDrops: 1,
    });
  });
});
