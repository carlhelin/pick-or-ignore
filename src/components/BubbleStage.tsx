import type { CSSProperties } from "react";
import { BUBBLE_LIFETIME_MS } from "../game/constants";
import type { BubbleSlot } from "../game/gameState";
import { RevealedLetter } from "./RevealedLetter";

interface BubbleStageProps {
  slot: BubbleSlot;
  /** Distance in px from the machine zone up to the letter slots, where bubbles vanish. */
  reach: number | undefined;
  onPop: () => void;
  onDragStart: () => void;
  onDrop: (position: number) => void;
  onReturn: () => void;
}

const bubbleStyle: CSSProperties & Record<"--bubble-lifetime", string> = {
  "--bubble-lifetime": `${BUBBLE_LIFETIME_MS}ms`,
};

/** Area above the machine that shows the rising bubble or the revealed letter. */
export function BubbleStage({ slot, reach, onPop, onDragStart, onDrop, onReturn }: BubbleStageProps) {
  const stageStyle = reach === undefined ? undefined : { "--word-reach": `${reach}px` } as CSSProperties;
  return (
    <div className="bubble-stage" style={stageStyle}>
      {slot.status === "floating" && (
        <button
          key={slot.bubble.id}
          className="bubble"
          type="button"
          aria-label="Pop bubble"
          style={bubbleStyle}
          onClick={onPop}
        >
          <span className="bubble-letter" aria-hidden="true">{slot.bubble.letter}</span>
          <span className="bubble-shine" />
        </button>
      )}
      {(slot.status === "revealed" || slot.status === "dragging") && (
        <>
          {slot.status === "revealed" && (
            <span className="bubble-pop" key={`pop-${slot.bubble.id}`} aria-hidden="true">
              <span className="bubble-pop-flash" />
              <span className="bubble-pop-ring" />
              {Array.from({ length: 8 }, (_, index) => (
                <span className="bubble-pop-particle" key={index} />
              ))}
            </span>
          )}
          <RevealedLetter
            key={slot.bubble.id}
            letter={slot.bubble.letter}
            onDragStart={onDragStart}
            onDrop={onDrop}
            onReturn={onReturn}
          />
        </>
      )}
    </div>
  );
}
