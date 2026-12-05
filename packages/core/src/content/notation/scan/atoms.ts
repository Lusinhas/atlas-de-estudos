import { tuples } from "./tuples";

export interface Token {
  text: string;
  start: number;
  end: number;
  tuple?: string;
}

const elevated = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵐ";
const lowered = "₀₁₂₃₄₅₆₇₈₉₊₋ₙₘ";
const lex =
  /°[CF]|[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵐ]+|[₀₁₂₃₄₅₆₇₈₉₊₋ₙₘ]+|\d+(?:[.,]\d+)?|[\p{Ll}\p{Lu}\p{Lt}\p{M}]+|[^\s]/gu;
const greek: Record<string, string> = {
  α: "alpha",
  β: "beta",
  γ: "gamma",
  θ: "theta",
  λ: "lambda",
  μ: "mu",
  π: "pi",
  ρ: "rho",
  σ: "sigma",
  τ: "tau",
  φ: "phi",
  ω: "omega",
  Δ: "Delta",
  Ω: "Omega",
};
export const units = new Set(
  "nm µm μm mm cm dm m km mg µg μg g kg t mL dL L mol mmol s ms min h Hz kHz MHz N kgf Pa kPa MPa atm J kJ cal kcal W kW V mV A mA Ω K °C °F °".split(
    " ",
  ),
);
const functions = new Set(["sen", "sin", "cos", "tan", "tg", "log", "ln", "exp"]);

export function tokens(text: string): Token[] {
  const groups = tuples(text);
  const result: Token[] = [];
  let occupied = 0;

  for (const match of text.matchAll(lex)) {
    if (match.index < occupied) {
      continue;
    }

    const group = groups.get(match.index);
    const value = group?.text ?? match[0];
    occupied = match.index + value.length;
    result.push({ text: value, start: match.index, end: occupied, tuple: group?.tex });
  }

  return result;
}

export function symbol(token: string, math: boolean) {
  if (/^pK[ab]$/u.test(token)) {
    return `\\mathrm{p}K_{\\mathrm{${token.at(-1)}}}`;
  }

  if (/^q(?:processo|sol|cal)$/u.test(token)) {
    return `q_{\\mathrm{${token.slice(1)}}}`;
  }

  if (token === "mgh" || token === "mv" || (math && token === "ky")) {
    return token;
  }

  if (/^Δ[A-Za-z]$/u.test(token)) {
    return `\\Delta ${token.slice(1)}`;
  }

  if (Object.hasOwn(greek, token)) {
    return `\\${greek[token]}`;
  }

  if (/^[a-zA-Z]$/u.test(token) || (math && /^(?:[abcz]i|xy|xy[z]|ab)$/u.test(token))) {
    return token;
  }

  if (functions.has(token)) {
    return `\\operatorname{${token}}`;
  }
}

export function script(token: string) {
  const upper = elevated.includes(token[0] ?? " ");
  const alphabet = upper ? elevated : lowered;
  const ascii = "0123456789+-nm";
  let value = "";

  for (const character of token) {
    const index = alphabet.indexOf(character);

    if (index < 0) {
      return "";
    }

    value += ascii.charAt(index);
  }

  return value ? `${upper ? "^" : "_"}{${value}}` : "";
}

export function unitTex(text: string) {
  if (text.startsWith("°")) {
    const scale = text.slice(1);

    return `{}^{\\circ}${scale ? `\\mathrm{${scale}}` : ""}`;
  }

  if (text === "Ω") {
    return "\\Omega";
  }

  return `\\mathrm{${text.replace(/^[µμ]/u, "\\mu ")}}`;
}
