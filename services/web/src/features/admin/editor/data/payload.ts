import type { EditorialRecord, Field } from "../schema";
import { changedChoices, type Letter } from "./answers";

import { fieldValue } from "./document";

export function payload(
  form: FormData,
  schema: readonly Field[],
  record?: EditorialRecord,
) {
  const data: Record<
    string,
    string | number | boolean | null | { letter: Letter; content: string }[]
  > = {};

  for (const field of schema) {
    const initial = fieldValue(record, field);
    const text = form.get(field.key);
    if (initial.locked || typeof text !== "string" || text === initial.text) {
      continue;
    }

    const value = field.kind === "document" ? text : text.trim();
    data[field.key] = valueFor(field, value);
  }

  const choices = changedChoices(form, record);
  if (choices) {
    data.choices = choices;
  }

  const state = form.get("transcriptionStatus");
  if (
    state === "verified" &&
    ["statement", "context", "answer", "kind", "theme", "choices"].some(
      (key) => key in data,
    )
  ) {
    throw new Error(
      "Salve as alterações antes de marcar a transcrição como verificada.",
    );
  }
  if (state === "pending" || state === "verified") {
    data.transcriptionStatus = state;
  }

  const publication = form.get("publication");
  if (publication === "draft" || publication === "published") {
    data.published = publication === "published";
  }

  return data;
}

function valueFor(field: Field, value: string) {
  if (!value.trim()) {
    if (field.required || field.blank === "reject") {
      throw new Error(`Preencha o campo ${field.label}.`);
    }

    return field.blank === "empty" ? "" : null;
  }

  if (field.kind !== "number") {
    return value;
  }

  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new Error(`Informe um número inteiro positivo em ${field.label}.`);
  }

  return number;
}
