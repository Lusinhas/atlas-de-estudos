import { crossing, fraction, gcd, product } from "./factors";

const reduction = new RegExp(
  String.raw`(^|=|\\(?:Rightarrow|Longrightarrow|quad)\s*)\s*(` +
    fraction +
    String.raw`)\s*(?==)`,
  "u",
);

export function calculation(tex: string, displayed = true) {
  if (tex.includes("\\begin{")) {
    return tex;
  }

  const crossed = tex.includes("\\cancel") ? tex : crossing(tex);
  const worked = crossed.includes("\\cancel") ? crossed : reduce(crossed);

  return displayed ? aligned(worked) : worked;
}

function reduce(tex: string) {
  return tex.replace(reduction, (match, lead, original, a, b, c, d) => {
    const numerator = Number(a ?? b);
    const denominator = Number(c ?? d);
    const factor = gcd(numerator, denominator);

    if (!numerator || !denominator || factor < 2) {
      return match;
    }

    const top = product(numerator, factor);
    const bottom = product(denominator, factor);

    return `${lead + original}=\\frac{${top}}{${bottom}}`;
  });
}

function aligned(tex: string) {
  const syntax = tex.replace(/\{,\}|(?<=\d),(?=\d)|\\,/gu, "");
  const separate = /[&;,:<>]|\\(?:quad|qquad|iff|implies|text|[lrLRA]\w*arrow)/u;

  if (tex.length < 48 || separate.test(syntax)) {
    return tex;
  }

  const terms = tex.split("=").map((part) => part.trim());

  if (terms.length < 3 || !terms.every(complete)) {
    return tex;
  }

  const [first, ...steps] = terms;

  return `\\begin{aligned}${first}&=${steps.join("\\\\&=")}\\end{aligned}`;
}

function complete(tex: string) {
  let depth = 0;

  for (const token of tex.matchAll(/(?<!\\)[{}]/gu)) {
    depth += token[0] === "{" ? 1 : -1;

    if (depth < 0) {
      return false;
    }
  }

  return Boolean(tex) && depth === 0 && !tex.includes("\\\\");
}
