interface CompletionDialogProps {
  variant: "word" | "level";
  word: string;
  levelId: number;
  levelWords: readonly string[];
  isFinalLevel: boolean;
  onContinue: () => void;
}

/** Modal shown after a word (UI-COMPLETE-001) or a whole level (UI-COMPLETE-002). */
export function CompletionDialog({ variant, word, levelId, levelWords, isFinalLevel, onContinue }: CompletionDialogProps) {
  const isLevel = variant === "level";
  const uniqueWords = [...new Set(levelWords)];
  const actionLabel = !isLevel ? "Next word" : isFinalLevel ? "Play again" : "Next level";

  return (
    <div className="completion-overlay" role="dialog" aria-modal="true" aria-labelledby="completion-title">
      <div className="completion-card">
        <div className="celebration" aria-hidden="true">✦</div>
        <h2 id="completion-title">{isLevel ? `Level ${levelId} complete!` : "Great spelling!"}</h2>
        <p>{isLevel ? "Words you picked correctly:" : word}</p>
        {isLevel && (
          <div className="word-recap">
            {uniqueWords.map((recapWord) => <span key={recapWord}>{recapWord}</span>)}
          </div>
        )}
        <button className="next-button" type="button" onClick={onContinue} autoFocus>
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
