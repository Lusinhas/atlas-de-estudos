import { expect, test } from "bun:test";
import { accumulate, fromRecord } from "~/features/study/challenge/attempt/model";
import { target } from "~/features/study/tracks/stages/activity";

test("uma conclusão distinta aumenta a chance uma vez e respeita o limite", () => {
  const course = fromRecord();
  const complete = { lessonId: "a", slug: "matematica--a", title: "A" };
  const changed = accumulate(course, [complete]);

  expect(changed.chance).toBeCloseTo(0.015);
  expect(accumulate(changed, [complete])).toEqual(changed);
  expect(accumulate({ ...course, chance: 0.079 }, [complete]).chance).toBe(0.08);
});

test("direciona leitura e prática da mesma aula a abas diferentes", () => {
  const lesson = {
    id: "l",
    title: "Frações",
    courseSlug: "matematica",
    slug: "matematica--fracoes",
    urlSlug: "fracoes",
    readingMinutes: 12,
  };
  const item = { id: "p", kind: "lesson", lesson };

  expect(target(item).href).toBe("/aulas/matematica/fracoes");
  expect(target({ ...item, note: "Exercício do Atlas" }).href).toBe(
    "/aulas/matematica/fracoes?modo=exercicios",
  );
});
