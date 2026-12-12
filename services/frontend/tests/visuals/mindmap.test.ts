import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildLayout,
  type MapLayout,
  Mindmap,
  measureNode,
  parseMindmap,
} from "~/ui/visuals/mindmap";

function assertDisjoint(layout: MapLayout) {
  for (let i = 0; i < layout.nodes.length; i += 1) {
    const a = layout.nodes[i];

    expect(a.x).toBeGreaterThanOrEqual(0);
    expect(a.y).toBeGreaterThanOrEqual(0);
    expect(a.x + a.width).toBeLessThanOrEqual(layout.width);
    expect(a.y + a.height).toBeLessThanOrEqual(layout.height);

    for (let j = i + 1; j < layout.nodes.length; j += 1) {
      const b = layout.nodes[j];
      const separateX = a.x + a.width <= b.x || b.x + b.width <= a.x;
      const separateY = a.y + a.height <= b.y || b.y + b.height <= a.y;

      expect(separateX || separateY, `${a.id} vs ${b.id}`).toBe(true);
    }
  }
}

test("parseMindmap atribui IDs determinísticos, herda tons e evita ciclos", () => {
  const parsed = parseMindmap({
    title: "Biologia Celular",
    root: {
      label: "Célula",
      note: "Unidade fundamental dos seres vivos.",
      children: [
        {
          label: "Membrana",
          children: [{ label: "Fosfolipídios" }, { label: "Proteínas" }],
        },
        { label: "Citoplasma" },
        { label: "Núcleo", tone: "danger" },
        { label: "Organelas" },
      ],
    },
  });

  expect(parsed).not.toBeNull();

  if (!parsed) {
    return;
  }

  expect(parsed.root.id).toBe("r");
  expect(parsed.root.children[0].id).toBe("r-0");
  expect(parsed.root.children[0].tone).toBe("accent");
  expect(parsed.root.children[0].children[1].id).toBe("r-0-1");
  expect(parsed.root.children[0].children[1].tone).toBe("accent");
  expect(parsed.root.children[1].tone).toBe("success");
  expect(parsed.root.children[2].tone).toBe("danger");
  expect(parsed.root.children[3].tone).toBe("area");

  const cyclic: Record<string, unknown> = { label: "Ciclo", children: [] };

  (cyclic.children as unknown[]).push(cyclic);

  const safe = parseMindmap({ root: cyclic });

  expect(safe?.root.children).toHaveLength(0);
  expect(parseMindmap({ root: { label: "   " } })).toBeNull();

  const dup = parseMindmap({
    root: {
      id: "x",
      label: "Raiz",
      children: [
        { id: "x", label: "Ramo 1" },
        { id: "x", label: "Ramo 2" },
      ],
    },
  });

  expect(dup?.root.id).toBe("x");
  expect(dup?.root.children[0].id).not.toBe("x");
  expect(dup?.root.children[1].id).not.toBe(dup?.root.children[0].id);

  let deep: Record<string, unknown> = { label: "Folha" };

  for (let i = 11; i >= 1; i -= 1) {
    deep = { label: `Nível ${i}`, children: [deep] };
  }

  const deepMap = parseMindmap({ root: deep });

  expect(deepMap).not.toBeNull();

  if (deepMap) {
    const deepLayout = buildLayout(deepMap.root, new Set(), "tree");

    expect(deepLayout.nodes).toHaveLength(9);
  }
});

test("measureNode calcula quebra de linha e altura proporcional", () => {
  const shortNode = measureNode("Mitose", false);
  const longNode = measureNode(
    "Divisão celular equacional que origina duas células idênticas",
    false,
  );
  const rootNode = measureNode("Biologia Celular", true);

  const wordNode = measureNode("Pneumoultramicroscopicossilicovulcanoconiótico", false);

  expect(shortNode.lines).toHaveLength(1);
  expect(longNode.lines.length).toBeGreaterThan(1);
  expect(longNode.lines.every((line) => line.length <= 18)).toBe(true);
  expect(wordNode.lines.length).toBeGreaterThan(1);
  expect(wordNode.lines.every((line) => line.length <= 18)).toBe(true);
  expect(longNode.height).toBeGreaterThan(shortNode.height);
  expect(rootNode.height).toBeGreaterThan(shortNode.height);
});

test("buildLayout organiza árvore direcional com até três ramos sem sobreposição", () => {
  const parsed = parseMindmap({
    layout: "tree",
    root: {
      label: "Funções Orgânicas",
      children: [
        {
          label: "Hidrocarbonetos",
          children: [
            { label: "Alcanos saturados" },
            { label: "Alcenos com dupla ligação" },
          ],
        },
        {
          label: "Álcoois e Fenóis",
          children: [{ label: "Hidroxila em carbono saturado" }],
        },
        { label: "Ácidos Carboxílicos" },
      ],
    },
  });

  expect(parsed).not.toBeNull();

  if (!parsed) {
    return;
  }

  const layout = buildLayout(parsed.root, new Set(), parsed.layout);
  const byId = new Map(layout.nodes.map((node) => [node.id, node]));

  expect(layout.bilateral).toBe(false);
  expect(layout.nodes).toHaveLength(7);
  expect(layout.edges).toHaveLength(6);
  expect(layout.nodes.filter((n) => n.dir === -1)).toHaveLength(0);

  for (const edge of layout.edges) {
    expect(edge.d).toMatch(/^M \d+ \d+ C \d+ \d+ \d+ \d+ \d+ \d+$/);

    const parent = byId.get(edge.from);
    const child = byId.get(edge.to);
    const match = /^M (\d+) (\d+) C .* (\d+) (\d+)$/.exec(edge.d);

    expect(parent && child && match).toBeTruthy();

    if (parent && child && match) {
      expect(Number(match[1])).toBe(parent.x + parent.width);
      expect(Number(match[3])).toBe(child.x);
    }
  }

  assertDisjoint(layout);
});

test("buildLayout divide quatro ou mais ramos bilateralmente e recolhe descendentes", () => {
  const parsed = parseMindmap({
    root: {
      label: "Física Moderna",
      children: [
        {
          label: "Relatividade Restrita",
          children: [
            { label: "Dilatação temporal" },
            { label: "Contração espacial" },
            { label: "Equivalência massa-energia" },
          ],
        },
        {
          label: "Mecânica Quântica",
          children: [
            { label: "Efeito fotoelétrico" },
            { label: "Dualidade onda-partícula" },
          ],
        },
        { label: "Física Nuclear", children: [{ label: "Fissão e fusão" }] },
        { label: "Modelos Atômicos" },
      ],
    },
  });

  expect(parsed).not.toBeNull();

  if (!parsed) {
    return;
  }

  const expanded = buildLayout(parsed.root, new Set(), parsed.layout);

  expect(expanded.bilateral).toBe(true);
  expect(expanded.nodes).toHaveLength(11);
  expect(expanded.nodes.some((n) => n.dir === -1)).toBe(true);
  expect(expanded.nodes.some((n) => n.dir === 1)).toBe(true);
  assertDisjoint(expanded);

  const collapsed = buildLayout(parsed.root, new Set(["r-0"]), parsed.layout);
  const collapsedBranch = collapsed.nodes.find((n) => n.id === "r-0");

  expect(collapsed.nodes).toHaveLength(8);
  expect(collapsed.edges).toHaveLength(7);
  expect(collapsedBranch?.collapsed).toBe(true);
  expect(collapsedBranch?.descendantCount).toBe(3);
  expect(collapsed.nodes.some((n) => n.id === "r-0-0")).toBe(false);
  assertDisjoint(collapsed);

  const radial = parseMindmap({
    layout: "radial",
    root: {
      label: "Ecologia",
      children: [{ label: "Produtores" }, { label: "Consumidores" }],
    },
  });

  expect(radial).not.toBeNull();

  if (radial) {
    const radialLayout = buildLayout(radial.root, new Set(), radial.layout);

    expect(radialLayout.bilateral).toBe(true);
    expect(radialLayout.nodes.some((n) => n.dir === -1)).toBe(true);
    expect(radialLayout.nodes.some((n) => n.dir === 1)).toBe(true);
    assertDisjoint(radialLayout);
  }
});

test("Mindmap renderiza SSR com título, nós, botões de expansão, lista e nota", () => {
  const item = {
    type: "mindmap",
    title: "Estrutura da Terra",
    caption: "Camadas internas do planeta.",
    root: {
      label: "Camadas da Terra",
      note: "O planeta se divide em crosta, manto e núcleo.",
      children: [
        {
          label: "Crosta",
          collapsed: true,
          children: [{ label: "Crosta continental" }, { label: "Crosta oceânica" }],
        },
        {
          label: "Manto",
          children: [{ label: "Astenosfera" }],
        },
      ],
    },
  };
  const markup = renderToStaticMarkup(createElement(Mindmap, { item }));

  expect(markup).toContain("Estrutura da Terra");
  expect(markup).toContain("Camadas internas do planeta.");
  expect(markup).toContain("Camadas da Terra");
  expect(markup).toContain("O planeta se divide em crosta, manto e núcleo.");
  expect(markup).toContain("Expandir tudo");
  expect(markup).toContain("Recolher ramos");
  expect(markup).toContain("mindmap-links");
  expect(markup).toContain("mindmap-list");
  expect(markup).toContain("width:100%");
  expect(markup).toContain("max-width:");
  expect(markup).toContain("min-width:");
  expect(markup).toContain("aspect-ratio:");
  expect(markup).toContain("+2");
  expect(markup).not.toContain("Crosta continental");
  expect(markup).toContain("Astenosfera");
  expect(markup).toContain('aria-expanded="false"');
  expect(markup).toContain('aria-expanded="true"');

  const directMarkup = renderToStaticMarkup(
    createElement(Mindmap, {
      title: "Direto",
      root: { label: "Raiz", children: [{ label: "Folha" }] },
    }),
  );

  expect(directMarkup).toContain("Direto");
  expect(directMarkup).toContain("Raiz");
  expect(directMarkup).toContain("Folha");
  expect(directMarkup).not.toContain("Expandir tudo");
  expect(renderToStaticMarkup(createElement(Mindmap, { item: {} }))).toBe("");
});
