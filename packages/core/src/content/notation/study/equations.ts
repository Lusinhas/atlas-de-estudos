import { parseAtlasMarkup } from "../../markup";

export function rawEquation(value: string) {
  const text = value.trim();

  if (!text.startsWith("\\(") && !text.startsWith("\\[")) {
    return value;
  }

  const parts = parseAtlasMarkup(text);
  const first = parts[0];

  return parts.length === 1 && first?.type === "math" ? first.tex : value;
}
