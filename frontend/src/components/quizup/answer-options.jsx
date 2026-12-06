export function AnswerOptions({ options, correct, picked, onChoose }) {
  const revealed = picked !== undefined && picked !== null;
  return (
    <div className="play-options">
      {options.map((option, optionIndex) => {
        const isCorrect = revealed && optionIndex === correct;
        const isWrong = revealed && optionIndex === picked && optionIndex !== correct;
        const className = isCorrect ? "play-option correct" : isWrong ? "play-option wrong" : revealed ? "play-option" : `play-option${picked === optionIndex ? " selected" : ""}`;
        const content = (
          <>
            <span className="play-letter">{String.fromCharCode(65 + optionIndex)}</span>
            <span>{option}</span>
            {isCorrect && <span className="answer-note">Correct</span>}
            {isWrong && <span className="answer-note">Your answer</span>}
          </>
        );
        if (!onChoose) return <div key={optionIndex} className={className}>{content}</div>;
        return (
          <button key={optionIndex} type="button" className={className} disabled={revealed} onClick={() => onChoose(optionIndex)}>
            {content}
          </button>
        );
      })}
    </div>
  );
}
