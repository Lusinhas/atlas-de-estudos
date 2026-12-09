import type { Catalog } from "~/features/practice/transport";
import { maximum } from "~/features/simulations/session";

export function available(catalog: Catalog, institution: string, subject: string) {
  const counts = [
    institution && catalog.institutions.find((item) => item.slug === institution),
    subject && catalog.subjects.find((item) => item.slug === subject),
  ]
    .map((item) => (item ? item.questionCount : undefined))
    .filter((count): count is number => typeof count === "number");

  return counts.length ? Math.min(...counts) : catalog.totals?.questions;
}

export function fit(value: number, limit?: number) {
  return Math.max(1, Math.min(value, limit || maximum.questions, maximum.questions));
}

export function supply(total?: number) {
  if (total === undefined) {
    return undefined;
  }

  return total === 1 ? "1 questão disponível" : `${total} questões disponíveis`;
}

export function ceiling(total?: number) {
  const limit = fit(maximum.questions, total);

  if (!total || total >= maximum.questions) {
    return `O limite é de ${limit} questões por simulado.`;
  }

  return limit === 1
    ? "Há 1 questão disponível para esses filtros."
    : `Há ${limit} questões disponíveis para esses filtros.`;
}

export function size(total?: number) {
  const limit = fit(maximum.questions, total);
  const range = limit === 1 ? "1 questão disponível" : `De 1 a ${limit} questões`;

  return `${range}, com banca e disciplina opcionais.`;
}
