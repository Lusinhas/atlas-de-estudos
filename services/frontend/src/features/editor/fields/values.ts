import { checkChange } from "~/features/editor/check";
import { iconValues } from "~/features/editor/icons";
import type { Row } from "~/features/editor/session/state";

import { alternatives, blocks, display } from "./blocks";
import { type FieldName, inputType } from "./schema";

export function values(form: FormData, fields: readonly FieldName[], original?: Row) {
  const output: Row = {};

  for (const key of fields) {
    Object.assign(output, change(form, key, original));
  }

  const verified = form.get("review");

  if (verified === "verified" || verified === "pending") {
    output.verified = verified === "verified";
  }

  return output;
}

function change(form: FormData, key: FieldName, original?: Row): Row {
  const raw = String(form.get(key) ?? "");

  if (key === "publication") {
    return publication(raw, original?.publishedAt);
  }

  if (key === "choices") {
    const next = choices(form, original?.choices);

    return next ? { choices: next } : {};
  }

  if (key === "icon") {
    return iconValues(form, original);
  }

  if (key === "check") {
    return checkChange(form, original?.check);
  }

  return raw === display(original?.[key]) ? {} : { [key]: fieldValue(key, raw) };
}

function publication(raw: string, publishedAt: unknown): Row {
  if (raw === "publish" && !publishedAt) {
    return { publishedAt: new Date().toISOString() };
  }

  return raw === "draft" && publishedAt ? { publishedAt: null } : {};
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
