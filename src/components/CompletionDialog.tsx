interface CompletionDialogProps {
  variant: "word" | "level" | "game";
  word: string;
  levelId: number;
  levelWords: readonly string[];
  completedWords: number;
  cleanWords: number;
  correctDrops: number;
  wrongDrops: number;
  onContinue: () => void;
}

/** Modal shown after a word (UI-COMPLETE-001) or a whole level (UI-COMPLETE-002). */
export function CompletionDialog({
  variant,
  word,
  levelId,
  levelWords,
  completedWords,
  cleanWords,
  correctDrops,
  wrongDrops,
  onContinue,
}: CompletionDialogProps) {
  const isLevel = variant === "level";
  const isGame = variant === "game";
  const uniqueWords = [...new Set(levelWords)];
  const totalDrops = correctDrops + wrongDrops;
  const accuracy = totalDrops === 0 ? 0 : Math.round((correctDrops / totalDrops) * 100);
  const rating = cleanWords >= 10 ? "Great!" : cleanWords >= 6 ? "Good try!" : "Keep practicing!";
  const actionLabel = isGame ? "Play again" : isLevel ? "Next level" : "Next word";
  const title = isGame ? "Game complete!" : isLevel ? `Level ${levelId} complete!` : "Great spelling!";

  return (
    <div className="completion-overlay" role="dialog" aria-modal="true" aria-labelledby="completion-title">
      <div className="completion-card">
        <div className="celebration" aria-hidden="true">✦</div>
        <h2 id="completion-title">{title}</h2>
        {isGame ? <p className="final-rating">{rating}</p> : <p>{isLevel ? "Words you picked correctly:" : word}</p>}
        {isLevel && (
          <div className="word-recap">
            {uniqueWords.map((recapWord) => <span key={recapWord}>{recapWord}</span>)}
          </div>
        )}
        {isGame && (
          <dl className="score-summary">
            <div><dt>Completed words</dt><dd>{completedWords}</dd></div>
            <div><dt>Clean words</dt><dd>{cleanWords}</dd></div>
            <div><dt>Wrong drops</dt><dd>{wrongDrops}</dd></div>
            <div><dt>Accuracy</dt><dd>{accuracy}%</dd></div>
          </dl>
        )}
        <button className="next-button" type="button" onClick={onContinue} autoFocus>
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
