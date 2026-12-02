import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import { Header } from "./header";
import { AnswerOptions } from "./answer-options";
import { apiFetch } from "../../lib/auth";
import { quizTypesPath } from "../../lib/quiz";
import { useQuizTypes } from "../../lib/quiz-types";
import { QUIZ_CHANGE_EVENT } from "../../lib/saved-quizzes";

export function GenerateScreen() {
  const { types } = useQuizTypes({ all: true });
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [quiz, setQuiz] = useState(null);

  async function submit(event) {
    event.preventDefault();
    const text = prompt.trim();
    if (!text) {
      setError("Describe the quiz you want.");
      return;
    }
    if (!category) {
      setError("Please choose a type.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const data = await apiFetch("/api/quizzes/generate", { method: "POST", auth: true, body: { prompt: text, category } });
      setQuiz(data.quiz);
      window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The quiz could not be generated.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header />
      <main className="page-main screen-enter">
        <div className="page-heading">
          <h1>Generate a quiz</h1>
          <p>Describe what you want and choose a category. Gemini writes the questions, then QuizUp saves the quiz.</p>
        </div>
        <form className="generate-form" onSubmit={submit}>
          <label className="field-label" htmlFor="generate-prompt">Prompt</label>
          <textarea id="generate-prompt" className="quiz-input prompt-box" value={prompt} maxLength={500} placeholder="A short quiz about the planets of the solar system" onChange={(event) => setPrompt(event.target.value)} />
          <label className="field-label" htmlFor="generate-category">Category</label>
          <select id="generate-category" className="quiz-input" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Choose a type</option>
            {types.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
          </select>
          {error ? <p role="alert" className="validation-error">{error}</p> : null}
          <Button type="submit" variant="quiz" disabled={busy}><Sparkles />{busy ? "Generating..." : "Generate quiz"}</Button>
        </form>
        {quiz ? (
          <section className="generated-quiz">
            <div className="page-heading">
              <h2>{quiz.title}</h2>
              {quiz.description ? <p>{quiz.description}</p> : null}
            </div>
            {quiz.questions.map((question, index) => (
              <article key={question.id} className="question-card">
                <h3>{index + 1}. {question.text}</h3>
                <AnswerOptions options={question.options} correct={question.correct} picked={-1} />
              </article>
            ))}
            <Button asChild variant="quiz"><Link to={quizTypesPath(quiz.category, quiz.id)}>Play this quiz</Link></Button>
          </section>
        ) : null}
      </main>
    </>
  );
}
