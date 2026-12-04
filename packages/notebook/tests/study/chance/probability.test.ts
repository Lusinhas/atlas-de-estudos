import { expect, test } from "bun:test";
import { Graduations } from "../../../src/study/surprise/chance";

const completedAt = "2026-01-01T00:00:00Z";

function lessons(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: crypto.randomUUID(),
    slug: `aula-${i}`,
    completedAt,
    scoped: true,
  }));
}

test.each([
  [0, 0],
  [1, 2],
  [2, 3],
  [5, 6],
  [14, 15],
  [15, 16],
  [90, 16],
])("%i conclusões distintas dão %i resultados favoráveis entre 200", (n, expected) => {
  expect(new Graduations(lessons(n), null).tickets()).toBe(expected);
});

test("a mesma aula em versões com e sem UUID conta uma só vez", () => {
  const [lesson] = lessons(1);

  if (!lesson) {
    throw new Error("Aula ausente.");
  }

  const legacy = { ...lesson, id: undefined };
  const renamed = { ...lesson, slug: "novo-nome" };
  const items = [legacy, lesson, renamed];
  const first = new Graduations(items, null);

  expect(first.tickets()).toBe(2);
  const saved = first.checkpoint(Date.parse(completedAt), crypto.randomUUID());
  const previous = { startedAt: saved.startedAt, known: new Set(saved.known) };
  expect(new Graduations(items, previous).tickets()).toBe(2);
  expect(new Graduations([], previous).tickets()).toBe(0);
});

test("conclusões antigas recebidas depois da sincronização não ganham bônus", () => {
  const previous = {
    startedAt: Date.parse(completedAt) + 10,
    known: new Set<string>(),
  };

  expect(new Graduations(lessons(10), previous).tickets()).toBe(2);
});
