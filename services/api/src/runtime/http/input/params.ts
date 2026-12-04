import { areaSchema, institutionFilterSchema } from "@atlas/core";

import { invalid } from "../output";
import { hasControl } from "./controls";

export function boards(query: URLSearchParams) {
  const result = institutionFilterSchema.safeParse(values(query, "instituicoes"));

  if (!result.success) {
    invalid("Informe até 40 identificadores de instituição distintos e válidos.");
  }

  return result.data;
}

export const areas = areaSchema.options;

export function isExamYear(value: string) {
  return /^\d{4}$/u.test(value) && Number(value) >= 1990 && Number(value) <= 2100;
}

export function term(q: URLSearchParams, key: string, max = 160) {
  const text = q.get(key)?.trim() ?? "";

  if (text.length > max || hasControl(text)) {
    invalid();
  }

  return text;
}

export function values(q: URLSearchParams, key: string, allowed?: readonly string[]) {
  const found = q
    .getAll(key)
    .flatMap((value) => value.split(","))
    .map((x) => x.trim())
    .filter(Boolean);

  if (
    found.length > 40 ||
    found.some(
      (x) => x.length > 160 || hasControl(x) || (allowed && !allowed.includes(x)),
    )
  ) {
    invalid();
  }

  return found;
}

export function integer(raw: string | null, fallback: number, max: number) {
  if (raw === null) {
    return fallback;
  }

  if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > max) {
    invalid();
  }

  return Number(raw);
}
