import { plainTextFromMarkup } from "@atlas/core";

export function citationLabel(
  text?: string,
  provider?: string | null,
  page?: number | null,
) {
  const parts = [text?.trim() ?? ""];
  const name = provider?.trim();

  if (name && !contains(parts[0] ?? "", name)) {
    parts.push(name);
  }

  const written = parts.join(" ");

  if (
    page &&
    !new RegExp(`\\b(?:p\\.|p[aá]g(?:ina)?s?\\.?)\\s*${page}(?!\\d)`, "iu").test(
      written,
    )
  ) {
    parts.push(`p. ${page}`);
  }

  return parts.filter(Boolean).join(" · ");
}

function contains(text: string, provider: string) {
  const words = (value: string) =>
    plainTextFromMarkup(value)
      .normalize("NFC")
      .toLocaleLowerCase("pt-BR")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();

  return ` ${words(text)} `.includes(` ${words(provider)} `);
}
