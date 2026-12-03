export type Question = {
  id: number;
  topic: string;
  question: string;
  options: readonly string[];
  /** Index of the correct entry in `options`. */
  answer: number;
  explanation: string;
};

export type QuizQuestion = {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correct: string;
  explanation: string;
};

export function shuffle<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const a = result[i]!;
    result[i] = result[j]!;
    result[j] = a;
  }
  return result;
}

/** Draws `count` different questions in random order, with their options shuffled too. */
export function buildQuiz(
  bank: readonly Question[],
  count: number,
  rand: () => number = Math.random,
): QuizQuestion[] {
  return shuffle(bank, rand)
    .slice(0, count)
    .map((q) => ({
      id: q.id,
      topic: q.topic,
      question: q.question,
      options: shuffle(q.options, rand),
      correct: q.options[q.answer] ?? "",
      explanation: q.explanation,
    }));
}

export function countCorrect(quiz: readonly QuizQuestion[], picks: readonly string[]): number {
  return quiz.filter((q, i) => picks[i] === q.correct).length;
}
