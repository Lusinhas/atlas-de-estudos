import { createHash } from "node:crypto";
import type { Reading } from "../catalog/types";

export function located({ evidence, kind, original, before }: Reading) {
  if (!Array.isArray(evidence.pages)) {
    return false;
  }

  if (evidence.medium !== "institutional-html") {
    return (
      evidence.pages.length > 0 &&
      evidence.pages.every((page) => Number.isSafeInteger(page) && page > 0)
    );
  }

  const { record } = evidence;

  if (kind !== "essay" || evidence.pages.length || !record) {
    return false;
  }

  const body = original ?? before;

  if (
    !written(record.locator) ||
    !written(record.text) ||
    !written(record.title) ||
    record.text !== record.text.normalize("NFC").trim().replace(/\s+/gu, " ") ||
    record.title !== body.theme ||
    !record.text.includes(record.title) ||
    !secureSource(evidence.sourceUrl) ||
    !secureSource(record.formatSourceUrl)
  ) {
    return false;
  }

  return createHash("sha256").update(record.text).digest("hex") === record.sha256;
}

function secureSource(value: string | undefined) {
  if (!written(value) || !URL.canParse(value)) {
    return false;
  }

  const url = new URL(value);

  return url.protocol === "https:" && !url.username && !url.password;
}

function written(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
