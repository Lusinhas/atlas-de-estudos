import type { Block } from "~/ui/practice";

const kinds: Record<string, string> = {
  figure: "Imagem",
  image: "Imagem",
  source: "Fonte",
  table: "Tabela",
  list: "Lista",
  formula: "Fórmula",
  callout: "Destaque",
};

export function describe(block: Block) {
  const kind = kinds[block.type ?? ""] ?? "Conteúdo formatado";
  const detail = block.asset?.alt || block.text || block.asset?.key || "";

  return detail ? `${kind}: ${detail}` : kind;
}
