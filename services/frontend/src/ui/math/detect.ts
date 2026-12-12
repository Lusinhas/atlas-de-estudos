const notation = /\$|\\[[(]|\[math\]/i;
const currency = /R\$(?=\s*\d)/g;
const deepest = 32;

export const mathSheet = "/math/katex.min.css";

export function hasMath(text: string) {
  return notation.test(text.replace(currency, ""));
}

export function containsMath(value: unknown, depth = 0): boolean {
  if (typeof value === "string") {
    return hasMath(value);
  }

  if (!value || typeof value !== "object" || depth > deepest) {
    return false;
  }

  const children = Array.isArray(value) ? value : Object.values(value);

  return children.some((child) => containsMath(child, depth + 1));
}

export function loadMath() {
  if (typeof document === "undefined") {
    return;
  }

  const current = document.querySelector<HTMLLinkElement>("link[data-math]");

  if (current) {
    current.media = "all";
    return;
  }

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = mathSheet;
  link.dataset.math = "";
  document.head.append(link);
}
