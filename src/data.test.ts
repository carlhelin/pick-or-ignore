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

  it("loads CMS language data by the selected language", async () => {
    const request = {
      open: vi.fn(),
      send: vi.fn(),
      status: 200,
      responseText: JSON.stringify(data),
      onload: null,
      onerror: null,
    } as unknown as XMLHttpRequest;
    vi.mocked(request.send).mockImplementation(() => {
      request.onload?.(new ProgressEvent("load"));
    });

    await expect(loadGameData(() => request, "https:", "english")).resolves.toEqual(parseGameData(data));
    expect(request.open).toHaveBeenCalledWith("GET", "lang/english/english.json", true);
  });

  it("rejects languages that are not packaged", async () => {
    await expect(loadGameData(() => new XMLHttpRequest(), "https:", "spanish"))
      .rejects.toThrow('Language "spanish" is not available.');
  });
});
