const hint =
  /\b(?:pontos?|vetor(?:es)?|vetorial|coordenadas?|pares? ordenados?|triplas?|centro|origem|normal|vértices?|círculo|plano cartesiano|abscissas?|ordenadas?)\b/iu;
const scalar = /^[-+−]?(?:\d+(?:[.,]\d+)?(?:\/\d+)?|[a-zA-Z])$/u;

export function tuples(text: string) {
  const spans = new Map<number, { text: string; tex?: string }>();

  for (const match of text.matchAll(/\(([^()\n]{1,130})\)/gu)) {
    const inside = match[1]?.trim() ?? "";
    const delimiter = inside.includes(";") ? ";" : ",";

    if (!inside.includes(delimiter) || /\b(?:19|20)\d{2}\b/u.test(inside)) {
      continue;
    }

    const fields = inside.split(delimiter).map((part) => part.trim());

    if (
      fields.length < 2 ||
      fields.length > 4 ||
      !fields.every((part) => scalar.test(part))
    ) {
      continue;
    }

    const around =
      text.slice(Math.max(0, match.index - 100), match.index) +
      " " +
      text.slice(match.index + match[0].length, match.index + match[0].length + 75);
    const explicit =
      delimiter === ";" ||
      /,\s+[+-]?\d|,\s*[−-]/u.test(inside) ||
      fields.length > 2 ||
      fields.some((part) => part.includes("/"));
    const certain = explicit || hint.test(around);
    const tex = certain
      ? `(${fields.map(coordinate).join(`${delimiter}\\,`)})`
      : undefined;

    spans.set(match.index, { text: match[0], tex });
  }

  return spans;
}

function coordinate(value: string) {
  const [top, bottom] = value.replace(/−/gu, "-").replace(",", "{,}").split("/");

  return bottom ? `\\frac{${top}}{${bottom}}` : (top ?? "");
}
