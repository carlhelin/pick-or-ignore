import { afterEach, describe, expect, it, vi } from "vitest";
import { playFeedback } from "./audio";

afterEach(() => vi.restoreAllMocks());

describe("playFeedback", () => {
  it("silently skips feedback when Web Audio is unavailable", () => {
    vi.stubGlobal("AudioContext", undefined);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    expect(() => playFeedback("correct", false)).not.toThrow();
    expect(warn).not.toHaveBeenCalled();
  });

  it("does not create audio while muted", () => {
    const AudioContextMock = vi.fn();
    vi.stubGlobal("AudioContext", AudioContextMock);

    playFeedback("wrong", true);

    expect(AudioContextMock).not.toHaveBeenCalled();
  });
});
