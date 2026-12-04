const identifiers = new Map([
  ["log", "\\log"],
  ["Δ", "\\Delta"],
  ["τ", "\\tau"],
  ["ρ", "\\rho"],
  ["λ", "\\lambda"],
]);
const operators = new Map([
  ["|", "\\mid"],
  ["−", "-"],
  ["·", "\\cdot"],
  ["∩", "\\cap"],
  ["⊥", "\\perp"],
]);
const literalOperators = new Set("=+()-[]");

export function mathToken(tag: string, children: unknown[]): string {
  const [value] = children;

  if (children.length !== 1 || typeof value !== "string") {
    throw new Error("Token matemático inválido.");
  }

  if (tag === "mi") {
    const symbol = identifier(value);

    if (symbol) {
      return symbol;
    }
  }

  if (tag === "mn" && /^[0-9]+(?:[.,][0-9]+)?$/u.test(value)) {
    return value;
  }

  if (tag === "mo") {
    const operator = operators.get(value) ?? (literalOperators.has(value) && value);

    if (operator) {
      return operator;
    }
  }

  throw new Error("Símbolo matemático não reconhecido.");
}

function identifier(value: string) {
  const symbol = identifiers.get(value);

  if (symbol) {
    return symbol;
  }

  if (/^Δ[A-Za-z]$/u.test(value)) {
    return `\\Delta ${value.slice(1)}`;
  }

  if (/^[A-Za-z]+$/u.test(value)) {
    return value.length === 1 ? value : `\\mathrm{${value}}`;
  }

  return undefined;
}
