import type { AnswerGuide } from "./guide";

export interface Verdict {
  choice: string;
  guide: AnswerGuide;
  outcome: "correct" | "incorrect" | "recorded";
}

export function grade(guide: AnswerGuide, choice: string): Verdict {
  const value = choice.trim().toUpperCase();
  const scored = guide.condition === "graded";

  return {
    guide,
    choice: value,
    outcome: scored
      ? (guide.sum !== undefined ? guide.sum === value : guide.letters.includes(value))
        ? "correct"
        : "incorrect"
      : "recorded",
  };
}

export function verdictFor(letter: string, verdict?: Verdict) {
  if (!verdict || verdict.outcome === "recorded") {
    return;
  }

  const value = letter.trim().toUpperCase();

  if (verdict.guide.letters.includes(value)) {
    return "correct";
  }

  if (value === verdict.choice) {
    return "incorrect";
  }
}

export function scoreOf(verdict: Verdict) {
  return verdict.outcome === "recorded" ? null : verdict.outcome === "correct";
}
