import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  clipBond,
  computeScale,
  layoutSpecies,
  Molecule,
  measureAtomBox,
  parseMolecule,
  placeLonePairs,
  splitFormula,
} from "~/ui/visuals/molecule";

function renderMolecule(item: unknown, caption?: string) {
  return renderToStaticMarkup(createElement(Molecule, { item, caption }));
}

function angularDistance(a: number, b: number): number {
  const diff = Math.abs(a - b) % (Math.PI * 2);

  return diff > Math.PI ? Math.PI * 2 - diff : diff;
}

test("parseMolecule valida estrutura única, reações e ignora entradas inválidas", () => {
  const single = parseMolecule({
    title: "Água",
    formula: "H2O",
    atoms: [
      { id: "o", symbol: "O", at: [0, 0], lonePairs: 2, partial: "δ−" },
      { id: "h1", symbol: "H", at: [-0.8, 0.6], partial: "δ+" },
      { id: "h2", symbol: "H", at: [0.8, 0.6], partial: "δ+" },
      { id: "bad", symbol: "X", at: ["nao", 1] },
    ],
    bonds: [
      { from: "o", to: "h1", order: 1 },
      { from: "o", to: "h2", order: 1 },
      { from: "o", to: "inexistente", order: 2 },
      { from: "o", to: "o", order: 1 },
    ],
  });

  expect(single).not.toBeNull();

  if (!single) {
    return;
  }

  expect(single.title).toBe("Água");
  expect(single.species).toHaveLength(1);
  expect(single.species[0].atoms).toHaveLength(3);
  expect(single.species[0].atoms[0].lonePairs).toBe(2);
  expect(single.species[0].bonds).toHaveLength(2);

  const skeletal = parseMolecule({
    atoms: [
      { id: "c1", symbol: "", at: [0, 0] },
      { id: "c2", symbol: "", at: [1, 0] },
    ],
    bonds: [{ from: "c1", to: "c2", order: 2 }],
  });

  expect(skeletal?.species[0].atoms[0].symbol).toBe("");
  expect(skeletal?.species[0].bonds[0].order).toBe(2);

  const reaction = parseMolecule({
    species: [
      {
        label: "A",
        role: "reactant",
        atoms: [{ id: "a", symbol: "H", at: [0, 0] }],
        bonds: [],
      },
      {
        label: "B",
        role: "product",
        atoms: [{ id: "b", symbol: "H", at: [0, 0], charge: "+", lonePairs: 9 }],
        bonds: [],
      },
    ],
    arrow: { kind: "equilibrium", above: "H⁺, Δ", below: "refluxo" },
  });

  expect(reaction?.species).toHaveLength(2);
  expect(reaction?.species[1].atoms[0].lonePairs).toBe(4);
  expect(reaction?.arrow).toEqual({
    kind: "equilibrium",
    above: "H⁺, Δ",
    below: "refluxo",
  });

  expect(parseMolecule(null)).toBeNull();
  expect(parseMolecule({})).toBeNull();
  expect(parseMolecule({ species: [] })).toBeNull();
  expect(parseMolecule({ atoms: [], bonds: [] })).toBeNull();
});

test("clipBond preserva vértices vazios e recorta símbolos O e CH3 corretamente", () => {
  const implicit = clipBond([0, 0], [60, 0], "", "");

  expect(implicit.x1).toBe(0);
  expect(implicit.y1).toBe(0);
  expect(implicit.x2).toBe(60);
  expect(implicit.y2).toBe(0);
  expect(implicit.length).toBe(60);

  const oxygenToVertex = clipBond([0, 0], [60, 0], "O", "");

  expect(oxygenToVertex.x1).toBeGreaterThan(8);
  expect(oxygenToVertex.x2).toBe(60);

  const oxygenToMethyl = clipBond([0, 0], [60, 0], "O", "CH3");
  const oxygenTrim = oxygenToMethyl.x1;
  const methylTrim = 60 - oxygenToMethyl.x2;

  expect(oxygenTrim).toBeGreaterThan(8);
  expect(methylTrim).toBeGreaterThan(oxygenTrim);
  expect(oxygenToMethyl.x1).toBeLessThan(oxygenToMethyl.x2);

  const parts = splitFormula("CH3");

  expect(parts.map((part) => [part.text, part.sub])).toEqual([
    ["CH", false],
    ["3", true],
  ]);

  const waterParts = splitFormula("H2O");

  expect(waterParts.map((part) => [part.text, part.sub])).toEqual([
    ["H", false],
    ["2", true],
    ["O", false],
  ]);
});

test("placeLonePairs posiciona pares livres nas direções mais distantes das ligações", () => {
  const box = measureAtomBox("O");
  const bondAngles = [Math.atan2(0.6, -0.8), Math.atan2(0.6, 0.8)];
  const pairs = placeLonePairs([0, 0], 2, bondAngles, box);

  expect(pairs).toHaveLength(2);

  for (const pair of pairs) {
    for (const bondAngle of bondAngles) {
      expect(angularDistance(pair.angle, bondAngle)).toBeGreaterThan(1.2);
    }

    expect(Math.sin(pair.angle)).toBeLessThan(0);
  }

  const terminalPairs = placeLonePairs([0, 0], 1, [0], measureAtomBox("N"));

  expect(terminalPairs).toHaveLength(1);
  expect(angularDistance(terminalPairs[0].angle, Math.PI)).toBeLessThan(0.01);

  const chlorinePairs = placeLonePairs([0, 0], 3, [Math.PI], measureAtomBox("Cl"));

  expect(chlorinePairs).toHaveLength(3);

  for (const pair of chlorinePairs) {
    expect(angularDistance(pair.angle, Math.PI)).toBeGreaterThan(1.4);
  }
});

test("layoutSpecies normaliza coordenadas pequenas de [0,0] a [1,0] para ~56px", () => {
  const parsed = parseMolecule({
    atoms: [
      { id: "a", symbol: "", at: [0, 0] },
      { id: "b", symbol: "", at: [1, 0] },
    ],
    bonds: [{ from: "a", to: "b", order: 1 }],
  });

  expect(parsed).not.toBeNull();

  if (!parsed) {
    return;
  }

  const species = parsed.species[0];

  expect(computeScale(species)).toBeCloseTo(56, 3);

  const layout = layoutSpecies(species);
  const dx = layout.atoms[1].x - layout.atoms[0].x;
  const dy = layout.atoms[1].y - layout.atoms[0].y;

  expect(Math.hypot(dx, dy)).toBeCloseTo(56, 1);
  expect(layout.width).toBeGreaterThanOrEqual(100);
  expect(layout.height).toBeGreaterThanOrEqual(88);

  const pixelSpec = parseMolecule({
    atoms: [
      { id: "a", symbol: "C", at: [20, 40] },
      { id: "b", symbol: "C", at: [80, 40] },
    ],
    bonds: [{ from: "a", to: "b", order: 3 }],
  });

  expect(pixelSpec).not.toBeNull();

  if (pixelSpec) {
    expect(computeScale(pixelSpec.species[0])).toBe(1);

    const tripleLayout = layoutSpecies(pixelSpec.species[0]);
    const tripleYs = tripleLayout.bonds[0].segments.map((segment) => segment.y1);

    expect(tripleYs).toHaveLength(3);
    expect(tripleYs[1] - tripleYs[0]).toBeCloseTo(4.5, 2);
    expect(tripleYs[2] - tripleYs[1]).toBeCloseTo(4.5, 2);
  }

  const doubleSpec = parseMolecule({
    atoms: [
      { id: "a", symbol: "C", at: [0, 0] },
      { id: "b", symbol: "O", at: [1, 0] },
    ],
    bonds: [{ from: "a", to: "b", order: 2 }],
  });

  expect(doubleSpec).not.toBeNull();

  if (doubleSpec) {
    const doubleLayout = layoutSpecies(doubleSpec.species[0]);
    const doubleYs = doubleLayout.bonds[0].segments.map((segment) => segment.y1);

    expect(doubleYs).toHaveLength(2);
    expect(Math.abs(doubleYs[0] - doubleYs[1])).toBeCloseTo(6, 2);
  }
});

test("renderiza SSR de água com pares livres, cargas parciais e ligação de hidrogênio", () => {
  const html = renderMolecule(
    {
      title: "Ligação de hidrogênio na água",
      formula: "H2O",
      atoms: [
        {
          id: "o1",
          symbol: "O",
          at: [0, 0],
          lonePairs: 2,
          partial: "δ−",
          tone: "danger",
          highlight: true,
          note: "Oxigênio eletronegativo com dois pares livres.",
        },
        { id: "h1", symbol: "H", at: [-0.8, 0.6], partial: "δ+", tone: "accent" },
        { id: "h2", symbol: "H", at: [0.8, 0.6], partial: "δ+", tone: "accent" },
        { id: "o2", symbol: "O", at: [2.3, 0.6], lonePairs: 2, partial: "δ−" },
        { id: "h3", symbol: "H", at: [3.1, 0], partial: "δ+" },
        { id: "h4", symbol: "H", at: [3.1, 1.2], partial: "δ+" },
      ],
      bonds: [
        { from: "o1", to: "h1", order: 1 },
        { from: "o1", to: "h2", order: 1 },
        {
          from: "h2",
          to: "o2",
          order: "dashed",
          label: "lig. H",
          note: "Interação dipolo permanente de alta intensidade.",
        },
        { from: "o2", to: "h3", order: 1 },
        { from: "o2", to: "h4", order: 1 },
      ],
    },
    "Polaridade e ponte de hidrogênio.",
  );

  expect(html).toContain("visual-molecule");
  expect(html).toContain("Ligação de hidrogênio na água");
  expect(html).toContain("molecule-lone-pairs");
  expect(html).toContain("δ−");
  expect(html).toContain("δ+");
  expect(html).toContain('data-order="dashed"');
  expect(html).toContain('stroke-dasharray="4 4"');
  expect(html).toContain("lig. H");
  expect(html).toContain("visual-note");
  expect(html).toContain("Polaridade e ponte de hidrogênio.");
});

test("renderiza SSR de anel aromático com rings, order aromatic, grupo destacado, wedge e hash", () => {
  const html = renderMolecule({
    title: "Derivado quiral do benzeno",
    atoms: [
      { id: "c1", symbol: "", at: [1, 0] },
      { id: "c2", symbol: "", at: [0.5, 0.866] },
      { id: "c3", symbol: "", at: [-0.5, 0.866] },
      { id: "c4", symbol: "", at: [-1, 0] },
      { id: "c5", symbol: "", at: [-0.5, -0.866] },
      { id: "c6", symbol: "", at: [0.5, -0.866] },
      { id: "ch", symbol: "C", at: [2, 0] },
      {
        id: "oh",
        symbol: "OH",
        at: [2.7, -0.7],
        highlight: true,
        tone: "success",
        note: "Hidroxila ligada ao carbono quiral.",
      },
      { id: "me", symbol: "CH3", at: [2.7, 0.7] },
      { id: "nh", symbol: "NH2", at: [3, 0], charge: "+" },
    ],
    bonds: [
      { from: "c1", to: "c2", order: "aromatic" },
      { from: "c2", to: "c3", order: "aromatic" },
      { from: "c3", to: "c4", order: "aromatic" },
      { from: "c4", to: "c5", order: "aromatic" },
      { from: "c5", to: "c6", order: "aromatic" },
      { from: "c6", to: "c1", order: "aromatic" },
      { from: "c1", to: "ch", order: 1 },
      { from: "ch", to: "oh", order: "wedge", note: "Saindo do plano." },
      { from: "ch", to: "me", order: "hash", note: "Entrando no plano." },
      { from: "ch", to: "nh", order: 1 },
    ],
    rings: [{ center: [0, 0], radius: 0.62, tone: "accent" }],
  });

  expect(html).toContain("molecule-ring");
  expect(html).toContain('data-order="aromatic"');
  expect(html).toContain('data-order="wedge"');
  expect(html).toContain("molecule-wedge");
  expect(html).toContain("<polygon");
  expect(html).toContain('data-order="hash"');
  expect(html).toContain("molecule-atom-highlight");
  expect(html).toContain('dy="3"');
  expect(html).toContain('font-size="0.72em"');
  expect(html).toContain("molecule-charge");
  expect(html).toContain("+");

  const hashMatch = /data-order="hash"[^>]*>(.*?)<\/g>/.exec(html);

  expect(hashMatch).not.toBeNull();

  if (hashMatch) {
    const lineMatches = hashMatch[1].match(/<line /g) ?? [];

    expect(lineMatches).toHaveLength(5);
  }
});

test("renderiza SSR de equação de esterificação com reagentes, produtos e seta de equilíbrio", () => {
  const html = renderMolecule({
    title: "Esterificação de Fischer",
    arrow: { kind: "equilibrium", above: "H⁺, Δ", below: "catálise ácida" },
    species: [
      {
        label: "Etanol",
        formula: "C₂H₅OH",
        role: "reactant",
        note: "Álcool primário que atua como nucleófilo.",
        atoms: [
          { id: "c1", symbol: "CH3", at: [0, 0] },
          { id: "c2", symbol: "CH2", at: [1, 0] },
          { id: "o", symbol: "OH", at: [2, 0], highlight: true, tone: "accent" },
        ],
        bonds: [
          { from: "c1", to: "c2", order: 1 },
          { from: "c2", to: "o", order: 1 },
        ],
      },
      {
        label: "Ácido acético",
        formula: "CH3COOH",
        role: "reactant",
        atoms: [
          { id: "c1", symbol: "CH3", at: [0, 0] },
          { id: "c2", symbol: "C", at: [1, 0] },
          { id: "o1", symbol: "O", at: [1, -1] },
          { id: "o2", symbol: "OH", at: [2, 0] },
        ],
        bonds: [
          { from: "c1", to: "c2", order: 1 },
          { from: "c2", to: "o1", order: 2 },
          { from: "c2", to: "o2", order: 1 },
        ],
      },
      {
        label: "Acetato de etila",
        formula: "C4H8O2",
        role: "product",
        note: "Éster de aroma frutado.",
        atoms: [
          { id: "c1", symbol: "CH3", at: [0, 0] },
          { id: "c2", symbol: "C", at: [1, 0] },
          { id: "o1", symbol: "O", at: [1, -1] },
          { id: "o2", symbol: "O", at: [2, 0], highlight: true, tone: "success" },
          { id: "c3", symbol: "CH2", at: [3, 0] },
          { id: "c4", symbol: "CH3", at: [4, 0] },
        ],
        bonds: [
          { from: "c1", to: "c2", order: 1 },
          { from: "c2", to: "o1", order: 2 },
          { from: "c2", to: "o2", order: 1 },
          { from: "o2", to: "c3", order: 1 },
          { from: "c3", to: "c4", order: 1 },
        ],
      },
      {
        label: "Água",
        formula: "H2O",
        role: "product",
        atoms: [
          { id: "o", symbol: "O", at: [0, 0], lonePairs: 2 },
          { id: "h1", symbol: "H", at: [-0.8, 0.6] },
          { id: "h2", symbol: "H", at: [0.8, 0.6] },
        ],
        bonds: [
          { from: "o", to: "h1", order: 1 },
          { from: "o", to: "h2", order: 1 },
        ],
      },
    ],
  });

  expect(html).toContain('data-mode="equation"');
  expect(html).toContain("Etanol");
  expect(html).toContain("C₂H₅OH");
  expect(html).toContain("Ácido acético");
  expect(html).toContain("Acetato de etila");
  expect(html).toContain("Água");
  expect(html).toContain('data-arrow-kind="equilibrium"');
  expect(html).toContain("H⁺, Δ");
  expect(html).toContain("catálise ácida");
  expect(html).toContain("molecule-plus");

  const plusCount = (html.match(/class="molecule-plus"/g) ?? []).length;
  const arrowCount = (html.match(/class="molecule-arrow"/g) ?? []).length;

  expect(plusCount).toBe(2);
  expect(arrowCount).toBe(1);
  expect(html).toContain("H<sub>2</sub>O");
});

test("renderiza SSR de ressonância e subscrito intermediário em H2O", () => {
  const html = renderMolecule({
    title: "Ressonância",
    arrow: { kind: "resonance" },
    species: [
      {
        label: "Forma I",
        atoms: [
          { id: "a", symbol: "H2O", at: [0, 0] },
          { id: "b", symbol: "O", at: [1, 0], charge: "−" },
        ],
        bonds: [{ from: "a", to: "b", order: 2 }],
      },
      {
        label: "Forma II",
        atoms: [
          { id: "a", symbol: "O", at: [0, 0], charge: "−" },
          { id: "b", symbol: "O", at: [1, 0] },
        ],
        bonds: [{ from: "a", to: "b", order: 2 }],
      },
    ],
  });

  expect(html).toContain('data-arrow-kind="resonance"');
  expect(html).toContain('dy="3"');
  expect(html).toContain('dy="-3"');
  expect(html).toContain("Forma I");
  expect(html).toContain("Forma II");
});

test("renderiza fallback vazio para itens inválidos ou sem átomos", () => {
  const emptyObj = renderMolecule({});
  const nullItem = renderMolecule(null);
  const emptySpecies = renderMolecule({ title: "Vazia", species: [] });
  const directEmpty = renderToStaticMarkup(createElement(Molecule, {}));

  for (const html of [emptyObj, nullItem, emptySpecies, directEmpty]) {
    expect(html).toContain("visual-molecule");
    expect(html).toContain("molecule-empty");
    expect(html).toContain("Sem dados para exibir a estrutura química.");
  }

  expect(emptySpecies).toContain("Vazia");
});
