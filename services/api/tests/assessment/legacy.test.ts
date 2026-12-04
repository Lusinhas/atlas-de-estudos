import { expect, test } from "bun:test";
import type { Assessment } from "@atlas/db";
import catalog from "../../resources/assessments.json";
import { availableEntries, definition } from "../../src/archive/assessment/catalog";

const key = "lingua-portuguesa--o-mesmo-fato-em-noticia-cronica-e-campanha";
const local = {
  prompt: "Qual texto informa um fato verificável?",
  choices: ["Uma notícia", "Um convite"],
  answer: "A" as const,
  explanation: "A notícia apresenta o acontecimento e sua fonte.",
};

test("cada aula do catálogo oferece três perguntas distintas com o banco vazio", () => {
  for (const key of Object.keys(catalog)) {
    const plan = definition({ key, items: null, revised: 0 });
    const items = availableEntries(plan, new Map(), false);
    const prompts = items.flatMap((item) => ("prompt" in item ? [item.prompt] : []));

    expect(new Set(prompts).size, key).toBe(3);
  }
});

test("Recupera a aferição da aula publicada com suplemento antigo", () => {
  const plan = definition({ key, items: null, revised: 0 });

  expect(plan.entries).toHaveLength(3);
  expect(definition({ key, items: JSON.stringify(plan.entries), revised: 0 })).toEqual(
    plan,
  );
  expect(() => definition(null)).toThrow();
  expect(() => definition({ key, items: null, revised: 1 })).toThrow();
});

test("Preserva tanto a seleção revisada quanto uma seleção personalizada antiga", () => {
  const { entries } = definition({ key, items: null, revised: 0 });
  const revised = definition({ key, items: JSON.stringify(entries), revised: 1 });
  const custom = definition({
    key,
    items: JSON.stringify([local, { sourceKey: "c" }, { sourceKey: "d" }]),
    revised: 0,
  });

  expect(revised.reserve).toBeNull();
  expect(custom.reserve).toBeNull();
  expect(custom.entries[0]).toEqual(local);
});

test("Só troca a questão indisponível por uma reserva editorial válida", () => {
  const entries: Assessment = [{ sourceKey: "a" }, { sourceKey: "b" }, local];
  const replacement = { ...local, prompt: "Que gênero anuncia uma ocorrência?" };
  const plan = { entries, reserve: { a: replacement, b: replacement } };
  const bank = new Map([["b", {}]]);

  expect(availableEntries(plan, bank, false)).toEqual([
    replacement,
    { sourceKey: "b" },
    local,
  ]);
  expect(
    availableEntries(
      plan,
      new Map([
        ["a", {}],
        ["b", {}],
      ]),
      false,
    ),
  ).toBe(entries);
  expect(() => availableEntries(plan, new Map(), false)).toThrow();
  expect(() => availableEntries({ entries, reserve: {} }, bank, true)).toThrow();
});
