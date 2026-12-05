import type { Region } from "./region";

const roles = new Set([
  "button",
  "link",
  "heading",
  "img",
  "checkbox",
  "combobox",
  "radio",
  "option",
  "searchbox",
  "slider",
  "switch",
  "tab",
  "textbox",
  "table",
  "list",
  "listitem",
]);
const attributes = [
  "role",
  "name",
  "level",
  "checked",
  "pressed",
  "selected",
  "disabled",
  "expanded",
];

export function semantics(nodes: unknown): string[] {
  if (!Array.isArray(nodes)) {
    return [];
  }

  return nodes.flatMap((node) => {
    if (!node || typeof node !== "object") {
      return [];
    }

    const values = roles.has(node.role)
      ? [
          JSON.stringify(
            attributes.map((key) =>
              typeof node[key] === "string"
                ? node[key].normalize("NFC").replace(/\s+/g, " ").trim()
                : node[key],
            ),
          ),
        ]
      : [];

    return values.concat(semantics(node.children));
  });
}

export function structure(left: Region, right: Region, horizontal: boolean) {
  const a = left.dom;
  const b = right.dom;
  const issues: string[] = [];

  if (JSON.stringify(a.viewport) !== JSON.stringify(b.viewport)) {
    issues.push("as dimensões da janela ou a escala do navegador são diferentes");
  }

  const leftX = a.x + a.fractionX;
  const rightX = b.x + b.fractionX;

  if (horizontal && Math.abs(leftX - rightX) > 0.5) {
    issues.push(`posição horizontal da região: ${leftX}px e ${rightX}px`);
  }

  if (Math.abs(a.width - b.width) > 0.5 || Math.abs(a.height - b.height) > 0.5) {
    issues.push(`dimensões da região: ${a.width}×${a.height} e ${b.width}×${b.height}`);
  }

  if (left.text !== right.text) {
    issues.push("o texto visível da região mudou");
  }

  if (JSON.stringify(left.roles) !== JSON.stringify(right.roles)) {
    issues.push("a semântica acessível da região mudou");
  }

  return issues;
}
