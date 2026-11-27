import { useRef, useState } from "react";
import { useGame } from "../game/useGame";
import { buildSlots } from "../game/rules";
import type { GameData } from "../types";
import { BubbleMachine } from "./BubbleMachine";
import { BubbleStage } from "./BubbleStage";
import { CompletionDialog } from "./CompletionDialog";
import { LetterSlots } from "./LetterSlots";
import { useVerticalGap } from "./useVerticalGap";
import { WordPicture } from "./WordPicture";

interface GameProps {
  data: GameData;
  random: () => number;
}

/** Game screen: header, word area, bubble machine, and completion dialog. */
export function Game({ data, random }: GameProps) {
  const [muted, setMuted] = useState(false);
  const { state, trial, actions } = useGame({ data, random, muted });
  const { phase } = state;
  const slotsRef = useRef<HTMLDivElement>(null);
  const machineZoneRef = useRef<HTMLElement>(null);
  const bubbleReach = useVerticalGap(slotsRef, machineZoneRef);

  return (
    <main className="screen">
      <section className="game" aria-label="Pick or Ignore spelling game">
        <header className="game-header">
          <div>
            <h1>Pick or Ignore</h1>
          </div>
          <div className="header-actions">
            <span className="level-pill">Level {trial.level_id}</span>
            <button
              className="sound-button"
              type="button"
              aria-label={muted ? "Turn sound on" : "Mute sound"}
              onClick={() => setMuted((value) => !value)}
            >
              {muted ? "🔇" : "🔊"}
            </button>
          </div>
        </header>

        <div className="play-area">
          <section className="machine-zone" aria-label="Bubble machine" ref={machineZoneRef}>
            <BubbleStage
              slot={state.bubble}
              reach={bubbleReach}
              onPop={actions.popBubble}
              onDragStart={actions.startDrag}
              onDrop={actions.dropLetter}
              onReturn={actions.returnLetter}
            />
            <BubbleMachine running={state.machineOn} onToggle={actions.toggleMachine} />
          </section>

          <section className="word-zone" aria-label="Word to spell">
            <WordPicture kind={trial.image} completed={phase === "wordComplete"} />
            <LetterSlots
              ref={slotsRef}
              slots={buildSlots(trial, state.filled)}
              feedback={state.feedback}
            />
          </section>
        </div>

        {phase !== "playing" && (
          <CompletionDialog
            variant={phase === "gameComplete" ? "game" : phase === "levelComplete" ? "level" : "word"}
            word={trial.word}
            levelId={trial.level_id}
            levelWords={state.levelWords}
            completedWords={state.completedWords}
            cleanWords={state.cleanWords}
            correctDrops={state.correctDrops}
            wrongDrops={state.wrongDrops}
            onContinue={actions.continueGame}
          />
        )}
      </section>
    </main>
  );
}
