import { useState, type CSSProperties, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { DECISION_WINDOW_MS } from "../game/constants";

interface RevealedLetterProps {
  letter: string;
  onDragStart: () => void;
  /** Called with the slot position under the pointer when the letter is released over a slot. */
  onDrop: (position: number) => void;
  /** Called when the letter is released away from every slot or the drag is cancelled. */
  onReturn: () => void;
}

interface DragPosition {
  pointerId: number;
  x: number;
  y: number;
}

function slotPositionAt(x: number, y: number): number | undefined {
  const slot = document.elementsFromPoint(x, y)
    .find((element): element is HTMLElement => element instanceof HTMLElement && element.dataset.slot !== undefined);
  return slot ? Number(slot.dataset.slot) : undefined;
}

/** The letter tile shown after a bubble pops. The player drags it onto a slot. */
export function RevealedLetter({ letter, onDragStart, onDrop, onReturn }: RevealedLetterProps) {
  const [drag, setDrag] = useState<DragPosition>();

  const isOwnPointer = (event: PointerEvent) => drag?.pointerId === event.pointerId;

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (drag) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ pointerId: event.pointerId, x: event.clientX, y: event.clientY });
    onDragStart();
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isOwnPointer(event)) return;
    setDrag({ pointerId: event.pointerId, x: event.clientX, y: event.clientY });
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isOwnPointer(event)) return;
    setDrag(undefined);
    const position = slotPositionAt(event.clientX, event.clientY);
    if (position === undefined) onReturn();
    else onDrop(position);
  };

  const handlePointerCancel = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isOwnPointer(event)) return;
    setDrag(undefined);
    onReturn();
  };

  const timerStyle: CSSProperties & Record<"--decision-window", string> = {
    "--decision-window": `${DECISION_WINDOW_MS}ms`,
  };

  return (
    <>
      <button
        className={`choice-letter${drag ? " is-dragging" : ""}`}
        type="button"
        aria-label={`Drag letter ${letter}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        style={timerStyle}
      >
        {letter}
        <span className="choice-timer" aria-hidden="true" />
      </button>
      {/*
        The visible tile follows the pointer from document.body. Inside the game
        layout, transformed or clipped ancestors would offset and hide a
        position: fixed element. The button above stays in place, invisible,
        and keeps the pointer capture.
      */}
      {drag && createPortal(
        <div className="choice-letter drag-ghost" aria-hidden="true" style={{ left: drag.x, top: drag.y }}>
          {letter}
        </div>,
        document.body,
      )}
    </>
  );
}
