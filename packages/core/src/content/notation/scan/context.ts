const variable =
  /(?<=\b(?:variável|incógnita|expoente|grau|coeficiente|eixo|polinômio em|potências? de|unidade imaginária)\s+)/iuy;
const divisor = /\s+divisor(?:a)?\s+d[ao]\b/iuy;

export function namedVariable(raw: string, text: string, start: number, end: number) {
  return (
    /^[b-df-np-z]$/iu.test(raw) &&
    (matchesAt(variable, text, start) || matchesAt(divisor, text, end))
  );
}

export function eligible(
  raw: string,
  text: string,
  start: number,
  end: number,
  math: boolean,
) {
  if (/^\d+[-–]\d+$/u.test(raw) || /^\d{1,2}\/0\d$/u.test(raw)) {
    return false;
  }

  if (/^[A-Z]\/[A-Z]$/u.test(raw) || /\d{4}\/\d{1,4}|\d{1,4}\/\d{4}/u.test(raw)) {
    return false;
  }

  if (/^[-−]/u.test(raw) && /[\p{L}\d)]$/u.test(text.slice(0, start))) {
    return false;
  }

  if (/^[aoe]\s+[−-]|^[aoe]\s*[-−]\d/u.test(raw) && !matchesAt(variable, text, start)) {
    return false;
  }

  if (/^\([a-z]\)/iu.test(raw) && !/[=+×−²³^]/u.test(raw)) {
    return false;
  }

  if (/^[A-Za-z]\/[A-Za-z]$/u.test(raw) && !math) {
    return false;
  }

  return (
    !/^\s*\/\s*\p{L}{2}/u.test(text.slice(end)) &&
    !/[\d\p{L}]\/$/u.test(text.slice(0, start))
  );
}

function matchesAt(pattern: RegExp, text: string, position: number) {
  pattern.lastIndex = position;

  return pattern.test(text);
}
