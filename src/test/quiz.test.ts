import { describe, expect, it } from "vitest";

import { QUESTIONS } from "@/lib/questions";
import { buildQuiz, countCorrect } from "@/lib/quiz";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe("AWS quiz", () => {
  it("draws the requested number of different questions", () => {
    const quiz = buildQuiz(QUESTIONS, 10);
    expect(quiz).toHaveLength(10);
    expect(new Set(quiz.map((q) => q.id)).size).toBe(10);
  });

  it("asks questions in a random order", () => {
    const a = buildQuiz(QUESTIONS, 10, seeded(1)).map((q) => q.id);
    const b = buildQuiz(QUESTIONS, 10, seeded(2)).map((q) => q.id);
    expect(a).not.toEqual(b);
  });

  it("keeps the right answer among four shuffled options", () => {
    for (const q of buildQuiz(QUESTIONS, QUESTIONS.length, seeded(7))) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.correct);
    }
  });

  it("scores one point per correct answer", () => {
    const quiz = buildQuiz(QUESTIONS, 3, seeded(3));
    const wrong = quiz[1]!.options.find((o) => o !== quiz[1]!.correct)!;
    expect(countCorrect(quiz, [quiz[0]!.correct, wrong, quiz[2]!.correct])).toBe(2);
  });
});
