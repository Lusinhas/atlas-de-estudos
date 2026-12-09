export const maximum = { questions: 60, minutes: 300 } as const;

export interface Problems {
  count?: string;
  duration?: string;
}

export function planProblems(
  count: number,
  duration: number | null,
  available: number = maximum.questions,
): Problems {
  const limit = Math.max(1, Math.min(available, maximum.questions));
  const problems: Problems = {};

  if (!within(count, limit)) {
    problems.count = countRange(limit);
  }

  if (duration !== null && !within(duration, maximum.minutes)) {
    problems.duration = `Informe uma duração de 1 a ${maximum.minutes} minutos.`;
  }

  return problems;
}

export function invalidPlan(count: number, duration: number | null) {
  const problems = planProblems(count, duration);

  return problems.count ?? problems.duration ?? "";
}

function within(value: number, limit: number) {
  return Number.isInteger(value) && value >= 1 && value <= limit;
}

function countRange(limit: number) {
  return limit === 1
    ? "Escolha 1 questão, a única disponível para esses filtros."
    : `Escolha de 1 a ${limit} questões.`;
}
