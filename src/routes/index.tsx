import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { QUESTIONS } from "@/lib/questions";
import { buildQuiz, countCorrect, type QuizQuestion } from "@/lib/quiz";

const LENGTHS = [5, 10, 20] as const;
const LETTERS = ["A", "B", "C", "D"];
const DESCRIPTION =
  "Test your AWS knowledge with random questions on compute, storage, networking, security and more.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AWS Quiz — random AWS practice questions" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "AWS Quiz — random AWS practice questions" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const primaryButton =
  "inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring outline-hidden";
const ghostButton =
  "inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 font-medium text-foreground transition-colors hover:bg-card focus-visible:ring-3 focus-visible:ring-ring outline-hidden";

function Index() {
  const [length, setLength] = useState<number>(10);
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [picks, setPicks] = useState<string[]>([]);
  const [step, setStep] = useState(0);

  const start = () => {
    setQuiz(buildQuiz(QUESTIONS, length));
    setPicks([]);
    setStep(0);
  };

  const current = quiz?.[step];

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 py-8 sm:py-12">
      <header className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        <span className="flex items-center gap-2">
          <img src="/favicon.png" alt="" width={24} height={24} className="rounded-md" />
          AWS Quiz
        </span>
        {quiz && current ? (
          <span>
            {step + 1} / {quiz.length}
          </span>
        ) : null}
      </header>

      <main className="flex flex-1 flex-col justify-center py-10">
        {!quiz ? (
          <section>
            <p className="font-mono text-sm text-primary">$ aws quiz start</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              How well do you know <span className="text-primary">AWS</span>?
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              Every round is a fresh random draw from {QUESTIONS.length} questions on compute,
              storage, networking, security and more.
            </p>

            <fieldset className="mt-10">
              <legend className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Questions per round
              </legend>
              <div className="mt-3 flex gap-3">
                {LENGTHS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={length === n}
                    onClick={() => setLength(n)}
                    className={`h-14 w-20 rounded-lg border font-mono text-xl font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring outline-hidden ${
                      length === n
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </fieldset>

            <button type="button" onClick={start} className={`${primaryButton} mt-10 text-lg`}>
              Start quiz
            </button>
          </section>
        ) : current ? (
          <QuestionView
            key={current.id}
            question={current}
            progress={step / quiz.length}
            isLast={step === quiz.length - 1}
            onNext={(pick) => {
              setPicks((p) => [...p, pick]);
              setStep((s) => s + 1);
            }}
          />
        ) : (
          <Results quiz={quiz} picks={picks} onAgain={start} onHome={() => setQuiz(null)} />
        )}
      </main>
    </div>
  );
}

function QuestionView({
  question,
  progress,
  isLast,
  onNext,
}: {
  question: QuizQuestion;
  progress: number;
  isLast: boolean;
  onNext: (pick: string) => void;
}) {
  const [pick, setPick] = useState<string | null>(null);
  const right = pick === question.correct;

  return (
    <section>
      <div className="h-1 overflow-hidden rounded-full bg-card">
        <div
          className="h-full bg-primary transition-[width] duration-300"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
      <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-primary">
        {question.topic}
      </p>
      <h1 className="mt-3 text-2xl font-bold leading-snug sm:text-3xl">{question.question}</h1>

      <ul className="mt-8 grid gap-3">
        {question.options.map((option, i) => {
          const isCorrect = option === question.correct;
          const isPicked = option === pick;
          let state = "border-border bg-card hover:border-primary";
          if (pick !== null) {
            if (isCorrect) state = "border-success bg-success/15";
            else if (isPicked) state = "border-destructive bg-destructive/15";
            else state = "border-border bg-card opacity-50";
          }
          return (
            <li key={option}>
              <button
                type="button"
                disabled={pick !== null}
                onClick={() => setPick(option)}
                className={`grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-lg border px-4 py-4 text-left transition-colors focus-visible:ring-3 focus-visible:ring-ring outline-hidden ${state}`}
              >
                <span className="font-mono text-sm text-muted-foreground">{LETTERS[i]}</span>
                <span className="min-w-0">{option}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite" className="mt-6 min-h-28">
        {pick !== null ? (
          <div className="rounded-lg border border-border bg-card p-4">
            <p className={`font-semibold ${right ? "text-success" : "text-destructive"}`}>
              {right ? "Correct" : `Not quite — the answer is ${question.correct}`}
            </p>
            <p className="mt-1 text-muted-foreground">{question.explanation}</p>
          </div>
        ) : null}
      </div>

      {pick !== null ? (
        <button type="button" onClick={() => onNext(pick)} className={`${primaryButton} mt-4`}>
          {isLast ? "See results" : "Next question"}
        </button>
      ) : null}
    </section>
  );
}

function Results({
  quiz,
  picks,
  onAgain,
  onHome,
}: {
  quiz: QuizQuestion[];
  picks: string[];
  onAgain: () => void;
  onHome: () => void;
}) {
  const score = countCorrect(quiz, picks);
  const percent = Math.round((score / quiz.length) * 100);
  const missed = quiz.filter((q, i) => picks[i] !== q.correct);
  const verdict =
    percent >= 90
      ? "Cloud architect material."
      : percent >= 70
        ? "Solid — a little more practice and you're there."
        : percent >= 40
          ? "Good start. Review the ones you missed and go again."
          : "Everyone starts somewhere. Try another round.";

  return (
    <section>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Your score</p>
      <h1 className="mt-3 font-mono text-6xl font-semibold sm:text-8xl">
        {score}
        <span className="text-muted-foreground"> / {quiz.length}</span>
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">
        {percent}% correct. {verdict}
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={onAgain} className={primaryButton}>
          Play again
        </button>
        <button type="button" onClick={onHome} className={ghostButton}>
          Change length
        </button>
      </div>

      {missed.length > 0 ? (
        <div className="mt-12">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Review what you missed
          </h2>
          <ul className="mt-4 grid gap-3">
            {missed.map((q) => (
              <li key={q.id} className="rounded-lg border border-border bg-card p-4">
                <p className="font-medium">{q.question}</p>
                <p className="mt-2 text-success">{q.correct}</p>
                <p className="mt-1 text-sm text-muted-foreground">{q.explanation}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
