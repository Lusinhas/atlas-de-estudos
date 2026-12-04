import type { Bank } from "../content/schema";

type Item = Bank["questions"][number];

export function validate(
  name: string,
  exam: Bank["exams"][number],
  entries: Item[],
  keys: Set<string>,
) {
  if (name !== `${exam.sourceKey}.json` || exam.questionCount !== entries.length) {
    throw new Error(`Identidade ou contagem inválida: ${name}`);
  }

  const numbers = new Set<number>();

  for (const item of entries) {
    if (
      item.examSourceKey !== exam.sourceKey ||
      numbers.has(item.number) ||
      keys.has(item.sourceKey) ||
      !item.statement.length ||
      !item.sourceUrl ||
      !item.hasSolution ||
      !item.solution ||
      !(
        item.solution.steps.length ||
        item.solution.parts.length ||
        item.solution.why
      ) ||
      !validAnswer(item)
    ) {
      throw new Error(`Questão inválida no caderno ${name}: ${item.number}`);
    }

    if (
      !item.external &&
      (item.solution.kind !== "editorial" ||
        item.solution.author !== "Atlas de Estudos")
    ) {
      throw new Error(`Resolução sem autoria editorial: ${item.sourceKey}`);
    }

    numbers.add(item.number);
    keys.add(item.sourceKey);
  }
}

function validAnswer(item: Item) {
  if (item.kind !== "objetiva") {
    return true;
  }

  const choices = new Set(item.choices.map((choice) => choice.letter));

  const letters =
    item.answer
      ?.trim()
      .toUpperCase()
      .split(/\s*\/\s*|\s+OU\s+/u) ?? [];
  const graded = letters.length > 0 && letters.every((letter) => choices.has(letter));

  return (
    choices.size === item.choices.length &&
    choices.size > 1 &&
    (item.metadata.annulled === true || graded)
  );
}
