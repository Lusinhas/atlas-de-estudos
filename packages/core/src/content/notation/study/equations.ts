import { parseAtlasMarkup } from "../../markup";

export function rawEquation(value: string) {
  const text = value.trim();

  if (!/^\\{1,2}[[(]/u.test(text)) {
    return value;
  }

  const parts = parseAtlasMarkup(text);
  const first = parts[0];

  return parts.length === 1 && first?.type === "math" ? first.tex : value;
}
