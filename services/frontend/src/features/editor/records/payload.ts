import { blocksToMarkdown, markdownToBlocks } from "@atlas/authoring";

import type { DeskItem, SectionName } from "../access";
import { type Field, fields } from "./fields";

export function inputValue(item: DeskItem, field: Field) {
  const value = item[field.key];

  if (value === undefined || value === null) {
    return "";
  }

  if (field.kind === "document") {
    return blocksToMarkdown(value);
  }

  return typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);
}

export function formPayload(
  section: SectionName,
  data: FormData,
  original: DeskItem = {},
) {
  const result: DeskItem = {};

  for (const field of fields(section)) {
    const value = data.get(field.key);

    if (
      typeof value !== "string" ||
      (field.key in original && value === inputValue(original, field))
    ) {
      continue;
    }

    if (!value.trim() && !(field.key in original)) {
      continue;
    }

    result[field.key] = parse(field, value);
  }

  const status = data.get("transcriptionStatus");

  if (
    status === "verified" &&
    ["statement", "context", "answer", "kind", "theme", "choices"].some(
      (key) => key in result,
    )
  ) {
    throw new Error(
      "Salve as alterações antes de marcar a transcrição como verificada.",
    );
  }

  if (status === "pending" || status === "verified") {
    result.transcriptionStatus = status;
  }
  if (section === "lessons" && "publishedAt" in result) {
    result.published = Boolean(result.publishedAt);
    delete result.publishedAt;
  }

  return result;
}

function parse(field: Field, raw: string) {
  if (field.kind === "document") {
    return markdownToBlocks(raw);
  }

  const text = raw.trim();

  if (!text) {
    return field.kind === "json" && field.key === "choices" ? [] : null;
  }

  if (field.kind === "integer") {
    const number = Number(text);

    if (!Number.isSafeInteger(number)) {
      throw new TypeError(`Informe um número inteiro em ${field.title}.`);
    }

    return number;
  }

  return field.kind === "json" ? JSON.parse(text) : text;
}
