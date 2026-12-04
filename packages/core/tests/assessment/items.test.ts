import { expect, test } from "bun:test";
import { lessonAssessmentDtoSchema } from "../../src";
import { assessment, bank, check, reading } from "./fixture";

test("o GET preserva material rico e opções sem expor a correção", () => {
  const item = {
    ...bank,
    answer: "A",
    solution: { explanation: "Divida ambos os membros por dois." },
    choices: bank.choices.map((choice) => ({ ...choice, correct: true })),
  };
  const parsed = lessonAssessmentDtoSchema.parse({
    ...assessment,
    items: [item, reading, check],
  });

  expect(parsed.items[0]).toMatchObject(bank);
  expect(parsed.items[0]).not.toHaveProperty("answer");
  expect(parsed.items[0]).not.toHaveProperty("solution");
  expect(parsed.items[0]?.choices[0]).not.toHaveProperty("correct");
  expect(parsed.items.slice(1)).toEqual([reading, check]);
});

test("a aferição exige três itens e três identidades distintas", () => {
  const repeated = { ...bank, id: "banco-2" };
  const invalid = [
    [reading, check],
    [reading, bank, reading],
    [bank, repeated, check],
  ];

  for (const items of invalid) {
    const parsed = lessonAssessmentDtoSchema.safeParse({ ...assessment, items });

    expect(parsed.success).toBe(false);
  }
});

test("opções repetidas ou além das cinco letras são rejeitadas", () => {
  const duplicate = { ...bank, choices: [bank.choices[0], bank.choices[0]] };
  const long = { ...reading, id: "extra", choices: ["1", "2", "3", "4", "5", "6"] };

  for (const item of [duplicate, long]) {
    const input = { ...assessment, items: [item, reading, check] };

    expect(lessonAssessmentDtoSchema.safeParse(input).success).toBe(false);
  }
});
