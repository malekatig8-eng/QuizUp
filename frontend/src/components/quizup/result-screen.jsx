import { Link } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "../ui/button";
import { Header } from "./header";
import { useResult } from "../../lib/results";
import { quizTypesPath } from "../../lib/quiz";
import { AnswerOptions } from "./answer-options";

export function ResultScreen({ resultId }) {
  const { result, ready, error } = useResult(resultId);

  if (!ready) {
    return <><Header create /><main className="page-main" /></>;
  }

  if (!result) {
    return (
      <>
        <Header create />
        <main className="page-main screen-enter">
          <Button asChild variant="quizOutline" className="back-button"><Link to="/profile"><ArrowLeft />Back</Link></Button>
          <p className="quiz-empty">{error || "This score could not be found."}</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Header create defaultCategory={result.category} />
      <main className="page-main screen-enter">
        <Button asChild variant="quizOutline" className="back-button"><Link to="/profile"><ArrowLeft />Back</Link></Button>
        <section className="success-panel">
          <div className="success-icon"><Check size={36} /></div>
          <h2>You scored {result.score} / {result.total}</h2>
          <p>{result.title}</p>
          {result.description ? <p className="quiz-blurb">{result.description}</p> : null}
          <div className="play-review">
            {result.questions.map((item, itemIndex) => (
              <article key={item.id} className="review-card">
                <h3>{itemIndex + 1}. {item.text}</h3>
                <AnswerOptions options={item.options} correct={item.correct} picked={item.picked} />
              </article>
            ))}
          </div>
          <Button asChild variant="quiz"><Link to={quizTypesPath(result.category, result.quizId)}>Play again</Link></Button>
        </section>
      </main>
    </>
  );
}
