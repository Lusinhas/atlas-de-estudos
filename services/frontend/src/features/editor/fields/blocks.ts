import type { Row } from "~/features/editor/session/state";

const letters = ["A", "B", "C", "D", "E"];

export function display(value: unknown): string {
  if (!Array.isArray(value)) {
    return String(value ?? "");
  }

  return value.every((v) => v && typeof v.text === "string" && v.type === "paragraph")
    ? value.map((v) => v.text).join("\n\n")
    : JSON.stringify(value, null, 2);
}

export function blocks(value: string) {
  if (value.trim().startsWith("[")) {
    const result = JSON.parse(value);

    if (!Array.isArray(result)) {
      throw new Error("Confira a estrutura do conteúdo.");
    }

    return result;
  }

  return value.trim()
    ? value.split(/\n\s*\n/).map((text) => ({ type: "paragraph", text }))
    : [];
}

export function alternatives(value: unknown) {
  const rows: Row[] = Array.isArray(value) ? value : [];
  const options = new Map<string, Row | undefined>();

  for (const row of rows) {
    const letter = String(row.letter);

    if (!options.has(letter)) {
      options.set(letter, row);
    }
  }

  for (const letter of letters) {
    if (!options.has(letter)) {
      options.set(letter, undefined);
    }
  }

  return options;
}
