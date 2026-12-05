import type { EditorialRecord } from "../schema";
import { fieldValue } from "./document";

export const letters = ["A", "B", "C", "D", "E"] as const;
export type Letter = (typeof letters)[number];

export function alternatives(record?: EditorialRecord) {
  const values = new Map<Letter, string>();
  let locked = false;

  if (Array.isArray(record?.choices)) {
    for (const choice of record.choices) {
      if (
        typeof choice !== "object" ||
        choice === null ||
        !letters.includes(choice.letter) ||
        values.has(choice.letter)
      ) {
        locked = true;
        continue;
      }

      const value = fieldValue(choice, {
        label: "Alternativa",
        key: "content",
        kind: "document",
      });
      locked ||= value.locked;
      values.set(choice.letter, value.text);
    }
  }

  return { values, locked };
}

export function changedChoices(form: FormData, record?: EditorialRecord) {
  const { values, locked } = alternatives(record);
  if (locked || !form.has("choice-A")) {
    return;
  }
  let edited = false;
  const choices: { letter: Letter; content: string }[] = [];

  for (const letter of letters) {
    const content = String(form.get(`choice-${letter}`) ?? "").trim();
    if (content !== (values.get(letter) ?? "").trim()) {
      edited = true;
    }
    if (content) {
      choices.push({ letter, content });
    }
  }

  return edited ? choices : undefined;
}
