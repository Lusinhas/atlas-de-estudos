import { mathToken } from "./tokens";

const arities = new Map<string, number | null>([
  ["mrow", null],
  ["mfrac", 2],
  ["msqrt", 1],
  ["msup", 2],
  ["msub", 2],
]);

export function toTex(node: unknown, depth = 0): string {
  if (!Array.isArray(node) || depth > 64) {
    throw new Error("Árvore matemática inválida.");
  }

  const [tag, ...children]: unknown[] = node;

  if (typeof tag !== "string" || !children.length) {
    throw new Error("Elemento matemático inválido.");
  }

  if (tag === "mi" || tag === "mn" || tag === "mo") {
    return mathToken(tag, children);
  }

  const arity = arities.get(tag);

  if (arity === undefined || (arity !== null && children.length !== arity)) {
    throw new Error("Estrutura matemática não reconhecida.");
  }

  return group(
    tag,
    children.map((child) => toTex(child, depth + 1)),
  );
}

function group(tag: string, children: string[]) {
  const [base, argument] = children;

  switch (tag) {
    case "mrow":
      return row(children);
    case "msqrt":
      return `\\sqrt{${base}}`;
    case "mfrac":
      return `\\frac{${base}}{${argument}}`;
    case "msub":
      return `{${base}}_{${argument}}`;
    case "msup":
      return `{${base}}^{${argument}}`;
    default:
      throw new Error("Grupo matemático não reconhecido.");
  }
}

function row(children: string[]) {
  if (children.length >= 3 && children[0] === "\\mid" && children.at(-1) === "\\mid") {
    return ["\\lvert", ...children.slice(1, -1), "\\rvert"].join(" ");
  }

  return children.join(" ");
}
