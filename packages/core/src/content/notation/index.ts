import { Expression } from "./grammar";
import { editable, tokens, units } from "./scan";

export { formatStudyTables } from "./study";

const subjects = new Set(["matematica", "fisica", "quimica", "biologia"]);
const word = /[\p{L}\p{M}\p{N}_]/u;
const variable =
  /\b(?:variável|incógnita|expoente|grau|coeficiente|eixo|polinômio em|potências? de|unidade imaginária)\s+$/iu;

export function notation(text: string, course: string): string {
  const strict = !subjects.has(course);
  const format = (piece: string) => expressions(piece, course === "matematica", strict);
  const output = editable(text, format);

  return output === text || editable(output, format) === output ? output : text;
}

function expressions(text: string, math: boolean, strict: boolean) {
  if (strict && !text.includes("=")) {
    return text;
  }

  const list = tokens(text);
  const parser = new Expression(list, math);
  let output = "";
  let last = 0;

  for (let i = 0; i < list.length; i++) {
    const first = list[i];

    if (!first || word.test(text.charAt(first.start - 1))) {
      continue;
    }

    const match = parser.read(i);
    const end = match && list[match.next - 1]?.end;

    if (!match || !end || word.test(text.charAt(end))) {
      continue;
    }

    const before = text.slice(0, first.start);
    const raw = text.slice(first.start, end);

    if (strict && !numericEquality(raw)) {
      continue;
    }

    const named =
      math &&
      /^[b-df-np-z]$/iu.test(raw) &&
      (variable.test(before) || /^\s+divisor(?:a)?\s+d[ao]\b/iu.test(text.slice(end)));

    if ((!match.marked && !named) || !eligible(raw, before, text.slice(end), math)) {
      continue;
    }

    output += `${text.slice(last, first.start)}\\(${match.tex}\\)`;
    last = end;
    i = match.next - 1;
  }

  return output + text.slice(last);
}

function eligible(raw: string, before: string, after: string, math: boolean) {
  if (/^\d+[-–]\d+$/u.test(raw) || /^\d{1,2}\/0\d$/u.test(raw)) {
    return false;
  }

  if (/^[A-Z]\/([A-Z])$/u.test(raw) || /\d{4}\/\d{1,4}|\d{1,4}\/\d{4}/u.test(raw)) {
    return false;
  }

  if (/^[-−]/u.test(raw) && /[\p{L}\d)]$/u.test(before)) {
    return false;
  }

  if (/^[aoe]\s+[−-]|^[aoe]\s*[-−]\d/u.test(raw) && !variable.test(before)) {
    return false;
  }

  if (/^\([a-z]\)/iu.test(raw) && !/[=+×−²³^]/u.test(raw)) {
    return false;
  }

  if (/^[A-Za-z]\/[A-Za-z]$/u.test(raw) && !math) {
    return false;
  }

  return !/^\s*\/\s*\p{L}{2}/u.test(after) && !/[\d\p{L}]\/$/u.test(before);
}

function numericEquality(raw: string) {
  const sides = raw.split("=");

  if (sides.length < 2 || !sides.every((side) => /\d/u.test(side))) {
    return false;
  }

  const parts = tokens(raw);
  const measured = sides.every((side) => tokens(side).some((t) => units.has(t.text)));

  return (
    (measured || /[+×÷·*/−-]/u.test(raw)) &&
    parts.every(({ text }) => !/\p{L}/u.test(text) || units.has(text))
  );
}
