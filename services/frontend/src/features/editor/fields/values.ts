import type { Row } from "~/features/editor/session";

import { structured } from "./schema";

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

export function letters(choices: unknown) {
  const rows: Row[] = Array.isArray(choices) ? choices : [];
  return [
    ...new Set([...rows.map((row) => String(row.letter)), "A", "B", "C", "D", "E"]),
  ];
}

export function values(form: FormData, fields: string[], original?: Row) {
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
      output[key] = structured.includes(key)
        ? blocks(raw)
        : raw === ""
          ? null
          : ["number", "year"].includes(key)
            ? Number(raw)
            : raw;
    }
  }

  const verified = form.get("review");

  if (verified === "verified" || verified === "pending") {
    output.verified = verified === "verified";
  }

  return output;
}

function choices(form: FormData, previous: unknown) {
  const list: Row[] = Array.isArray(previous) ? previous : [];
  let changed = false;
  const next = letters(list).flatMap((letter) => {
    const old = list.find((c) => c.letter === letter);
    const text = String(form.get(`choice-${letter}`) ?? "");

    if (text === display(old?.content)) {
      return old ? [old] : [];
    }

    changed = true;

    return text.trim() ? [{ ...old, letter, content: blocks(text) }] : [];
  });

  return changed ? next : undefined;
}
