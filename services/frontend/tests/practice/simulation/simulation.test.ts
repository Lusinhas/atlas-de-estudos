import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { planProblems } from "~/features/simulations/session/plan";
import { begin, clock, type Item, move } from "~/features/simulations/session/state";
import { persist, restore } from "~/features/simulations/session/storage";
import { Setup } from "~/features/simulations/setup";

const items: Item[] = ["um", "dois"].map((id, i) => ({
  id,
  revision: "inicial",
  number: i + 1,
  board: "Atlas",
  year: 2030,
  subject: "Geografia",
}));
test("returning to a question adds each visit to its elapsed time", () => {
  const started = begin(items, 3, 2, 10_000);
  const second = move(started, 1, 13_000);
  const first = move(second, 0, 15_000);
  const ended = move(first, 0, 21_000);

  expect(ended.elapsed).toEqual({ um: 9_000, dois: 2_000 });
  expect(ended.requested).toBe(3);
});
test("expiry caps the timer even if the browser resumes late", () => {
  const started = begin(items, 2, 1, 1_000);
  const ended = move(started, 0, 300_000);

  expect(ended.elapsed.um).toBe(60_000);
  expect(clock(59_200)).toBe("01:00");
  expect(clock(-1)).toBe("00:00");
});

test("a quantidade fora do intervalo indica o limite real dos filtros", () => {
  for (const count of [0, -2, 2.5, Number.NaN, 4]) {
    expect(planProblems(count, 30, 3)).toEqual({ count: "Escolha de 1 a 3 questões." });
  }

  expect(planProblems(1, null, 1)).toEqual({});
  expect(planProblems(0, null, 1).count).toBe(
    "Escolha 1 questão, a única disponível para esses filtros.",
  );
  expect(planProblems(61, 0, 200)).toEqual({
    count: "Escolha de 1 a 60 questões.",
    duration: "Informe uma duração de 1 a 300 minutos.",
  });
});

test("uma prova sem prazo conserva o tempo de leitura e a duração zero é inválida", () => {
  const started = begin(items, 2, null, 1_000);
  const moved = move(started, 1, 500_000);
  expect(started.deadline).toBeNull();
  expect(moved.elapsed.um).toBe(499_000);
  expect(() => begin(items, 2, 0, 1_000)).toThrow(RangeError);
});

test("each notebook restores only its own simulation in the same tab", () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
  const session = begin(items, 2, 10, 1_000);
  session.choices.um = "B";

  persist("primeiro", session, storage);

  expect(restore("segundo", storage)).toBeNull();
  persist("segundo", null, storage);

  expect(restore("primeiro", storage)?.choices).toEqual({ um: "B" });
  persist("primeiro", null, storage);

  expect(restore("primeiro", storage)).toBeNull();
});

test("the question count stops at the questions available for the filters", () => {
  const html = renderToStaticMarkup(
    createElement(Setup, {
      catalog: { institutions: [], subjects: [], totals: { questions: 3 } },
      start: () => undefined,
    }),
  );
  const field = /<input[^>]*name="count"[^>]*>/.exec(html)?.[0] ?? "";

  expect(field).toContain('max="3"');
  expect(field).toContain('value="3"');
  expect(html).toMatch(/aria-label="Aumentar o número de questões" disabled=""/);
});
