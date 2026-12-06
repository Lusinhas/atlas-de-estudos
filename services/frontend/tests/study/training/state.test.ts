import { expect, test } from "bun:test";
import { accumulate, fromRecord } from "~/features/training/attempt/model";
import { groupedActivities } from "~/features/training/stages/activity";

test("uma conclusão distinta aumenta a chance uma vez e respeita o limite", () => {
  const course = fromRecord();
  const complete = { lessonId: "a", slug: "matematica--a", title: "A" };
  const changed = accumulate(course, [complete]);

  expect(changed.chance).toBeCloseTo(0.015);
  expect(accumulate(changed, [complete])).toEqual(changed);
  expect(accumulate({ ...course, chance: 0.079 }, [complete]).chance).toBe(0.08);
});

test("conserva os números da etapa e o destino de cada grupo", () => {
  const lesson = {
    id: "l",
    title: "Frações",
    courseSlug: "matematica",
    slug: "matematica--fracoes",
    urlSlug: "fracoes",
    readingMinutes: 12,
  };
  const items = Array.from({ length: 10 }, (_, index) => ({
    id: String(index + 1),
    kind: "lesson",
    lesson,
    note: index === 4 || index === 5 ? "Exercício do Atlas" : undefined,
  }));
  const [[reading, lessons], [practice, exercises]] = groupedActivities(items);

  expect(reading).toBe("Aulas");
  expect(lessons.map((row) => row.number)).toEqual([1, 2, 3, 4, 7, 8, 9, 10]);
  expect(lessons[3].destination.href).toBe("/aulas/matematica/fracoes");
  expect(practice).toBe("Exercícios do Atlas");
  expect(exercises.map((row) => row.number)).toEqual([5, 6]);
  expect(exercises[1].destination.href).toBe(
    "/aulas/matematica/fracoes?modo=exercicios",
  );
});
