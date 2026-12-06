import type { Row } from "~/features/editor/session";

import { type FieldName, inputType } from "./schema";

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

  for (const letter of ["A", "B", "C", "D", "E"]) {
    if (!options.has(letter)) {
      options.set(letter, undefined);
    }
  }

  return options;
}

export function values(form: FormData, fields: readonly FieldName[], original?: Row) {
  const output: Row = {};

  for (const key of fields) {
    const raw = String(form.get(key) ?? "");

    if (key === "publication") {
      if (raw === "publish" && !original?.publishedAt) {
        output.publishedAt = new Date().toISOString();
      } else if (raw === "draft" && original?.publishedAt) {
        output.publishedAt = null;
      }
    } else if (key === "choices") {
      const next = choices(form, original?.choices);

      if (next) {
        output.choices = next;
      }
    } else if (raw !== display(original?.[key])) {
      output[key] = fieldValue(key, raw);
    }
  }

  const verified = form.get("review");

  if (verified === "verified" || verified === "pending") {
    output.verified = verified === "verified";
  }

  return output;
}

function fieldValue(name: FieldName, raw: string) {
  const type = inputType(name);
  if (type === "textarea") {
    return blocks(raw);
  }

  if (raw === "") {
    return null;
  }

  return type === "number" ? Number(raw) : raw;
}

function choices(form: FormData, previous: unknown) {
  let changed = false;
  const next = [...alternatives(previous)].flatMap(([letter, old]) => {
    const text = String(form.get(`choice-${letter}`) ?? "");

    if (text === display(old?.content)) {
      return old ? [old] : [];
    }

    changed = true;

    return text.trim() ? [{ ...old, letter, content: blocks(text) }] : [];
  });

  return changed ? next : undefined;
}
