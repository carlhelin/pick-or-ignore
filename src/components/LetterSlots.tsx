import type { Ref } from "react";
import type { Feedback } from "../types";
import type { Slot } from "../game/rules";

interface LetterSlotsProps {
  slots: readonly Slot[];
  feedback: Feedback;
  ref?: Ref<HTMLDivElement>;
}

const feedbackMessages: Record<Feedback, string> = {
  idle: "",
  correct: "Correct.",
  wrong: "Try again.",
};

/** One slot per word position. `data-slot` marks drop targets for RevealedLetter. */
export function LetterSlots({ slots, feedback, ref }: LetterSlotsProps) {
  return (
    <>
      <div ref={ref} className={`letter-slots feedback-${feedback}`} aria-label="Letter slots">
        {slots.map(({ position, letter, isTarget }) => (
          <div
            className={`letter-slot${isTarget && !letter ? " slot-open" : ""}`}
            key={position}
            data-slot={position}
            aria-label={letter ? `Position ${position + 1}: ${letter}` : `Empty position ${position + 1}`}
          >
            {letter ?? "?"}
          </div>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{feedbackMessages[feedback]}</p>
    </>
  );
}
