import { describe, expect, it, vi } from "vitest";
import data from "../public/data/english.json";
import { loadGameData, parseGameData } from "./data";

describe("English game data", () => {
  it("contains valid complete trials from one to four missing letters", () => {
    const parsed = parseGameData(data);
    expect(parsed.trials.length).toBeGreaterThan(3);
    expect(new Set(parsed.trials.map((trial) => trial.number_missing))).toEqual(new Set([1, 2, 3, 4]));
  });

  it("rejects a target object assigned to the wrong position", () => {
    const broken = structuredClone(data);
    broken.trials[0].target_list[0].obj_id = "letter-b";
    expect(() => parseGameData(broken)).toThrow(/places b in position 1/);
  });

  it("rejects levels whose trials are not listed together", () => {
    const broken = structuredClone(data);
    broken.trials.push({ ...broken.trials[0], trial_id: 99 });
    expect(() => parseGameData(broken)).toThrow(/level 1 trials must be listed together/);
  });

  it("uses embedded game data for a file-origin launch", async () => {
    window.__PICK_OR_IGNORE_DATA__ = data;
    const createRequest = vi.fn(() => {
      throw new Error("XHR must not run for the embedded file package.");
    });

    await expect(loadGameData(createRequest, "file:")).resolves.toEqual(parseGameData(data));
    expect(createRequest).not.toHaveBeenCalled();
  });
});
