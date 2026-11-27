let audioContext: AudioContext | undefined;

type AudioContextConstructor = new () => AudioContext;

function getAudioContextConstructor(): AudioContextConstructor | undefined {
  const browserWindow = window as typeof window & {
    webkitAudioContext?: AudioContextConstructor;
  };
  return browserWindow.AudioContext ?? browserWindow.webkitAudioContext;
}

/** Note frequencies in Hz: a rising chime for correct, a falling tone for wrong. */
const NOTES = {
  correct: [523, 659, 784],
  wrong: [260, 190],
} as const;

const NOTE_SPACING_S = 0.1;
const NOTE_LENGTH_S = 0.15;
const PEAK_GAIN = 0.15;
const SILENT_GAIN = 0.0001;

/** Plays a short Web Audio cue (DEV-MEDIA-002). Failures are logged, never thrown (DEV-MEDIA-003). */
export function playFeedback(kind: "correct" | "wrong", muted: boolean): void {
  if (muted) return;
  const AudioContextClass = getAudioContextConstructor();
  if (!AudioContextClass) return;
  try {
    const context = (audioContext ??= new AudioContextClass());
    // Browsers may create the context suspended until a user gesture.
    if (context.state === "suspended") void context.resume();
    const startTime = context.currentTime;
    NOTES[kind].forEach((frequency, index) => {
      const noteStart = startTime + index * NOTE_SPACING_S;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(SILENT_GAIN, noteStart);
      gain.gain.exponentialRampToValueAtTime(PEAK_GAIN, noteStart + 0.02);
      gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, noteStart + NOTE_LENGTH_S - 0.01);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + NOTE_LENGTH_S);
    });
  } catch (error) {
    console.warn("Could not play game feedback.", error);
  }
}
