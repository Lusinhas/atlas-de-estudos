import type { Block } from "~/ui/practice";

const kinds: Record<string, string> = {
  figure: "Imagem",
  image: "Imagem",
  source: "Fonte",
  table: "Tabela",
  list: "Lista",
  formula: "Fórmula",
  callout: "Destaque",
  chart: "Gráfico",
  model: "Modelo 3D",
  scene: "Modelo 3D",
  mindmap: "Mapa mental",
  diagram: "Diagrama",
  canvas: "Desenho técnico",
  circuit: "Circuito",
  molecule: "Estrutura química",
  graph: "Grafo",
};

export function describe(block: Block) {
  const kind = kinds[block.type ?? ""] ?? "Conteúdo formatado";
  const record = block as Record<string, unknown>;
  const title = typeof record.title === "string" ? record.title : "";
  const caption = typeof record.caption === "string" ? record.caption : "";
  const detail =
    block.asset?.alt || block.text || title || caption || block.asset?.key || "";

  return detail ? `${kind}: ${detail}` : kind;
}
