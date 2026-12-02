import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "../ui/button";
import { Header } from "./header";
import { useQuiz } from "../../lib/saved-quizzes";
import { quizTypesPath } from "../../lib/quiz";
import { getToken } from "../../lib/auth";
import { saveResult } from "../../lib/results";
import { AnswerOptions } from "./answer-options";

export function PlayQuizScreen({ category, quizId }) {
  const { quiz: loaded, ready, error } = useQuiz(quizId);
  const quiz = loaded && loaded.category.toLowerCase() === category.toLowerCase() ? loaded : null;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [saveNote, setSaveNote] = useState("");

  if (!ready) {
    return <><Header create defaultCategory={category} /><main className="page-main" /></>;
  }

  if (!quiz) {
    return (
      <>
        <Header create defaultCategory={category} />
        <main className="page-main screen-enter">
          <Button asChild variant="quizOutline" className="back-button"><Link to={quizTypesPath(category)}><ArrowLeft />Back</Link></Button>
          <p className="quiz-empty">{error || "This quiz could not be found."}</p>
        </main>
      </>
    );
  }

  const question = quiz.questions[index];
  const total = quiz.questions.length;
  const score = quiz.questions.filter((item) => answers[item.id] === item.correct).length;

  function choose(optionIndex) {
    if (!question || answers[question.id] !== undefined) return;
    setAnswers((old) => ({ ...old, [question.id]: optionIndex }));
  }

  async function finish() {
    if (!question || answers[question.id] === undefined || finished) return;
    setFinished(true);
    if (!getToken()) {
      setSaveNote("Log in to save this score to your profile.");
      return;
    }
    try {
      await saveResult({
        quizId: quiz.id,
        answers: quiz.questions.map((item) => ({ questionId: item.id, picked: answers[item.id] })),
      });
      setSaveNote("Saved to your profile.");
    } catch (caught) {
      setSaveNote(caught instanceof Error ? caught.message : "Could not save this score.");
    }
  }

  return (
    <>
      <Header create defaultCategory={category} />
      <main className="page-main screen-enter">
        <Button asChild variant="quizOutline" className="back-button"><Link to={quizTypesPath(category)}><ArrowLeft />Back</Link></Button>
        {finished ? (
          <section className="success-panel">
            <div className="success-icon"><Check size={36} /></div>
            <h2>You scored {score} / {total}</h2>
            <p>{quiz.title}</p>
            {saveNote && <p className="save-note">{saveNote}</p>}
            {quiz.description ? <p className="quiz-blurb">{quiz.description}</p> : null}
            <div className="play-review">
              {quiz.questions.map((item, itemIndex) => (
                <article key={item.id} className="review-card">
                  <h3>{itemIndex + 1}. {item.text}</h3>
                  <AnswerOptions options={item.options} correct={item.correct} picked={answers[item.id]} />
                </article>
              ))}
            </div>
            <Button variant="quiz" onClick={() => { setFinished(false); setIndex(0); setAnswers({}); setSaveNote(""); }}>Try again</Button>
          </section>
        ) : question ? (
          <>
            <div className="page-heading">
              <h1>{quiz.title}</h1>
              {quiz.description ? <p className="quiz-blurb">{quiz.description}</p> : null}
              <p>Question {index + 1} of {total}</p>
            </div>
            <div className="progress-track" aria-hidden="true"><span style={{ width: `${((index + 1) / total) * 100}%` }} /></div>
            <h2 className="play-question">{question.text}</h2>
            <AnswerOptions options={question.options} correct={question.correct} picked={answers[question.id]} onChoose={choose} />
            <div className="play-nav">
              {index > 0 && <Button variant="quizOutline" onClick={() => setIndex(index - 1)}><ArrowLeft />Previous</Button>}
              {index < total - 1 ? (
                <Button variant="quiz" disabled={answers[question.id] === undefined} onClick={() => setIndex(index + 1)}>Next<ArrowRight /></Button>
              ) : (
                <Button variant="quiz" disabled={answers[question.id] === undefined} onClick={finish}>Finish</Button>
              )}
            </div>
          </>
        ) : (
          <p className="quiz-empty">This quiz has no questions.</p>
        )}
      </main>
    </>
  );
}
