import { expect, test } from "bun:test";
import assessments from "../../resources/assessments.json";
import pilots from "../../resources/pilots.json";

test("a curadoria sem rede reúne origens distintas e protege a aferição padrão", () => {
  const reserved = new Set(
    Object.values(assessments).flatMap((items) =>
      items.flatMap((item) => ("sourceKey" in item ? [item.sourceKey] : [])),
    ),
  );
  const lessons = Object.values(pilots.lessons);

  for (const sourceKeys of lessons) {
    expect(sourceKeys.length).toBeGreaterThanOrEqual(5);
    expect(new Set(sourceKeys).size).toBe(sourceKeys.length);
  }

  const choices = [...lessons.flat(), ...pilots.reviews.flatMap((r) => r.questions)];
  expect(choices.filter((key) => reserved.has(key))).toEqual([]);
});
