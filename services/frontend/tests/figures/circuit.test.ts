import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Circuit, parseCircuit, segmentGeometry } from "~/ui/visuals/circuit";
import { CircuitSymbol } from "~/ui/visuals/circuit/symbols";

function renderCircuit(item: unknown, caption?: string) {
  return renderToStaticMarkup(createElement(Circuit, { item, caption }));
}

test("parseCircuit infers cols and rows and computes horizontal, vertical, and diagonal geometry", () => {
  const parsed = parseCircuit({
    title: "Geometria mista",
    components: [
      { id: "r1", type: "resistor", from: [0, 0], to: [2, 0], label: "R1" },
      { id: "r2", type: "resistor", from: [2, 0], to: [2, 2], label: "R2" },
      { id: "r3", type: "resistor", from: [0, 0], to: [2, 2], label: "R3" },
      { type: "switch", from: [2, 2], to: [0, 2] },
      { type: "invalid", from: [0, 0], to: [1, 0] },
    ],
    nodes: [{ at: [0, 0], label: "A" }],
  });

  expect(parsed).not.toBeNull();

  if (!parsed) {
    return;
  }

  expect(parsed.cols).toBe(2);
  expect(parsed.rows).toBe(2);
  expect(parsed.layout.cell).toBe(128);
  expect(parsed.layout.cellX).toBe(128);
  expect(parsed.layout.cellY).toBe(88);
  expect(parsed.components).toHaveLength(4);
  expect(parsed.components[3].closed).toBe(true);

  const horizontal = segmentGeometry(
    parsed.components[0].from,
    parsed.components[0].to,
    parsed.layout,
  );
  const vertical = segmentGeometry(
    parsed.components[1].from,
    parsed.components[1].to,
    parsed.layout,
  );
  const diagonal = segmentGeometry(
    parsed.components[2].from,
    parsed.components[2].to,
    parsed.layout,
  );

  expect(horizontal.angleDeg).toBe(0);
  expect(vertical.angleDeg).toBe(90);
  expect(diagonal.angleDeg).toBe(34.51);
  expect(diagonal.length).toBeGreaterThan(horizontal.length);
  expect(horizontal.length).toBeGreaterThan(vertical.length);

  const explicit = parseCircuit({
    cols: 5,
    rows: 3,
    components: [{ type: "wire", from: [1, 1], to: [3, 1] }],
  });

  expect(explicit?.cols).toBe(5);
  expect(explicit?.rows).toBe(3);
});

test("renders series and parallel circuit with battery, resistors, bulb, ammeter, and interactive switch", () => {
  const baseCircuit = {
    title: "Associação mista com chave",
    components: [
      {
        id: "bat",
        type: "battery",
        from: [0, 2],
        to: [0, 0],
        label: "E",
        value: "12 V",
        note: "Fonte ideal de força eletromotriz constante.",
      },
      {
        id: "amp",
        type: "ammeter",
        from: [0, 0],
        to: [2, 0],
        label: "A",
        value: "2 A",
        tone: "accent",
      },
      {
        id: "r1",
        type: "resistor",
        from: [2, 0],
        to: [4, 0],
        label: "R₁",
        value: "4 Ω",
      },
      {
        id: "lamp",
        type: "bulb",
        from: [4, 0],
        to: [4, 2],
        label: "L",
        value: "2 Ω",
        tone: "warning",
      },
      {
        id: "r2",
        type: "resistor",
        from: [2, 0],
        to: [2, 2],
        label: "R₂",
        value: "6 Ω",
      },
      { type: "wire", from: [4, 2], to: [2, 2] },
      {
        id: "sw",
        type: "switch",
        from: [2, 2],
        to: [0, 2],
        label: "S",
        closed: true,
      },
    ],
    currents: [{ from: [0, 0], to: [2, 0], label: "i", tone: "accent" }],
  };

  const closedHtml = renderCircuit(
    baseCircuit,
    "Circuito fechado em regime permanente.",
  );

  expect(closedHtml).toContain("visual-circuit");
  expect(closedHtml).toContain("Associação mista com chave");
  expect(closedHtml).toContain(
    '<span class="swap"><span>Abrir chave</span><span data-hidden="" aria-hidden="true">Fechar chave</span></span>',
  );
  expect(closedHtml).toContain("Chave fechada — circuito conduzindo.");
  expect(closedHtml).toContain('data-type="battery"');
  expect(closedHtml).toContain(
    '<line class="circuit-battery-thick" x1="-6.5" y1="-7.5" x2="-6.5" y2="7.5"></line>',
  );
  expect(closedHtml).toContain('<line x1="6.5" y1="-15.5" x2="6.5" y2="15.5"></line>');
  expect(closedHtml).toContain('x2="-7.9"');
  expect(closedHtml).toContain('x1="7.4"');
  expect(closedHtml).toContain('x="88" y="127"');
  expect(closedHtml).toContain('x="88" y="157"');
  expect(closedHtml).toContain('x="48"');
  expect(closedHtml).toContain('data-type="resistor"');
  expect(closedHtml).toContain('data-type="bulb"');
  expect(closedHtml).toContain('data-type="ammeter"');
  expect(closedHtml).toContain('data-type="switch"');
  expect(closedHtml).toContain('data-closed="true"');
  expect(closedHtml).toContain('data-conducting="true"');
  expect(closedHtml).toContain("circuit-bulb-lit");
  expect(closedHtml).toContain('class="circuit-conductor"');
  expect(closedHtml).toContain("--circuit-max-w:620px");
  expect(closedHtml).toContain("12 V");
  expect(closedHtml).toContain("R₁");
  expect(closedHtml).toContain("R₂");
  expect(closedHtml).toContain("circuit-junction");
  expect(closedHtml).toContain("Circuito fechado em regime permanente.");

  const openHtml = renderCircuit({
    ...baseCircuit,
    components: baseCircuit.components.map((component) =>
      component.id === "sw" ? { ...component, closed: false } : component,
    ),
  });

  expect(openHtml).toContain(
    '<span class="swap"><span data-hidden="" aria-hidden="true">Abrir chave</span><span>Fechar chave</span></span>',
  );
  expect(openHtml).toContain("Chave aberta — ramo interrompido.");
  expect(openHtml).toContain('data-closed="false"');
  expect(openHtml).toContain('data-conducting="false"');
  expect(openHtml).not.toContain("circuit-bulb-lit");
  expect(openHtml).toContain("circuit-switch-gap");
  expect(openHtml).toContain('stroke-dasharray="3 3"');
  expect(openHtml).toContain('data-interrupted="true"');
});

test("renders diagonal Wheatstone bridge with 5 resistors, named nodes A-D, and current arrows", () => {
  const html = renderCircuit({
    title: "Ponte de Wheatstone",
    components: [
      { type: "resistor", from: [0, 1], to: [2, 0], label: "R₁", value: "10 Ω" },
      { type: "resistor", from: [2, 0], to: [4, 1], label: "R₂", value: "20 Ω" },
      { type: "resistor", from: [0, 1], to: [2, 2], label: "R₃", value: "15 Ω" },
      { type: "resistor", from: [2, 2], to: [4, 1], label: "R₄", value: "30 Ω" },
      {
        type: "resistor",
        from: [2, 0],
        to: [2, 2],
        label: "Rg",
        value: "50 Ω",
        tone: "area",
        note: "Na ponte em equilíbrio, a corrente no ramo central é nula.",
      },
    ],
    nodes: [
      { at: [0, 1], label: "A", tone: "accent", note: "Terminal de entrada." },
      { at: [2, 0], label: "B", tone: "ink" },
      { at: [4, 1], label: "C", tone: "accent", note: "Terminal de saída." },
      { at: [2, 2], label: "D", tone: "ink" },
    ],
    currents: [
      { from: [0, 1], to: [2, 0], label: "i₁", tone: "accent" },
      { from: [0, 1], to: [2, 2], label: "i₂", tone: "success" },
    ],
  });

  expect(html).toContain("Ponte de Wheatstone");
  expect(html).toContain("rotate(-18.97)");
  expect(html).toContain("rotate(18.97)");
  expect(html).toContain("rotate(90)");
  expect(html).toContain("Rg");
  expect(html).toContain("50 Ω");
  expect(html).toContain(">A</text>");
  expect(html).toContain(">B</text>");
  expect(html).toContain(">C</text>");
  expect(html).toContain(">D</text>");
  expect(html).toContain("i₁");
  expect(html).toContain("i₂");
  expect(html).toContain("<marker");
  expect(html).toContain("marker-end");
  expect(html).toContain("Selecionar nó A");
  expect(html).toContain("Inspecionar Resistor Rg (50 Ω)");
});

test("renders RLC circuit with resistor, inductor, capacitor, vertical voltmeter, diode, and ground", () => {
  const html = renderCircuit({
    title: "Malha RLC com diodo e terra",
    components: [
      { type: "resistor", from: [0, 0], to: [1.5, 0], label: "R", value: "100 Ω" },
      { type: "inductor", from: [1.5, 0], to: [3, 0], label: "L", value: "20 mH" },
      { type: "capacitor", from: [3, 0], to: [4.5, 0], label: "C", value: "4 μF" },
      {
        type: "voltmeter",
        from: [4.5, 0],
        to: [4.5, 2],
        label: "V",
        value: "5 V",
        tone: "accent",
      },
      { type: "diode", from: [4.5, 2], to: [2, 2], label: "D₁", tone: "danger" },
      { type: "wire", from: [2, 2], to: [0, 2] },
      { type: "wire", from: [0, 2], to: [0, 0] },
      { type: "ground", from: [2, 2], to: [2, 3], label: "GND", value: "0 V" },
    ],
  });

  expect(html).toContain("Malha RLC com diodo e terra");
  expect(html).toContain('data-type="resistor"');
  expect(html).toContain('data-type="inductor"');
  expect(html).toContain('data-type="capacitor"');
  expect(html).toContain('data-type="voltmeter"');
  expect(html).toContain('data-type="diode"');
  expect(html).toContain('data-type="ground"');
  expect(html).toContain('class="circuit-conductor"');
  expect(html).toContain("rotate(-90)");
  expect(html).toContain(">V</text>");
  expect(html).toContain("<polygon");
  expect(html).toContain("20 mH");
  expect(html).toContain("4 μF");
  expect(html).toContain("GND");
  expect(html).toContain("0 V");
  expect(html).toContain(
    "Clique em qualquer componente do circuito para ver detalhes.",
  );
});

test("renders empty fallback when circuit data is missing or invalid", () => {
  const emptyHtml = renderCircuit({ title: "Circuito vazio", components: [] });
  const nullHtml = renderCircuit(null);

  expect(emptyHtml).toContain("visual-circuit");
  expect(emptyHtml).toContain("Circuito vazio");
  expect(emptyHtml).toContain("circuit-empty");
  expect(emptyHtml).toContain("Sem dados para exibir o circuito.");
  expect(nullHtml).toContain("circuit-empty");
  expect(parseCircuit(undefined)).toBeNull();
  expect(
    parseCircuit({ components: [{ type: "resistor", from: [0, 0], to: [0, 0] }] }),
  ).toBeNull();
});

test("keeps neutral conductor lines separate from semantic glyphs and lights bulb only when conducting", () => {
  const circuit = {
    title: "Lâmpada com condutor neutro",
    components: [
      {
        id: "w1",
        type: "wire",
        from: [0, 0],
        to: [2, 0],
        tone: "accent",
      },
      {
        id: "b1",
        type: "bulb",
        from: [2, 0],
        to: [2, 2],
        label: "L",
        tone: "warning",
      },
      {
        id: "r1",
        type: "resistor",
        from: [2, 2],
        to: [0, 2],
        label: "R",
        tone: "success",
      },
      {
        id: "s1",
        type: "switch",
        from: [0, 2],
        to: [0, 0],
        label: "S",
        closed: true,
      },
      {
        id: "g1",
        type: "ground",
        from: [2, 2],
        to: [2, 3],
        tone: "danger",
      },
    ],
  };

  const litHtml = renderCircuit(circuit);
  const conductorTags = litHtml.match(/<line class="circuit-conductor"[^>]*>/g) ?? [];

  expect(conductorTags.length).toBeGreaterThanOrEqual(8);

  for (const tag of conductorTags) {
    expect(tag).not.toContain("stroke=");
  }

  expect(litHtml).toContain('class="circuit-glyph"');
  expect(litHtml).toContain('stroke="var(--visual-warning)"');
  expect(litHtml).toContain('stroke="var(--visual-success)"');
  expect(litHtml).toContain('stroke="var(--visual-danger)"');
  expect(litHtml).toContain('class="circuit-body circuit-bulb-lit"');
  expect(litHtml).toContain('fill="var(--visual-warning-soft)"');
  expect(litHtml).toContain("--circuit-max-w:428px");

  const darkHtml = renderCircuit({
    ...circuit,
    components: circuit.components.map((component) =>
      component.id === "s1" ? { ...component, closed: false } : component,
    ),
  });

  expect(darkHtml).not.toContain("circuit-bulb-lit");
  expect(darkHtml).not.toContain('fill="var(--visual-warning-soft)"');
  expect(darkHtml).toContain('data-conducting="false"');
});

test("trims capacitor leads cleanly and sizes selection box to fit tall plates", () => {
  const parsed = parseCircuit({
    components: [
      { id: "bat", type: "battery", from: [0, 2], to: [0, 0], label: "E" },
      { id: "cap", type: "capacitor", from: [0, 0], to: [2, 0], label: "C" },
      { id: "res", type: "resistor", from: [2, 0], to: [2, 2], label: "R" },
    ],
  });

  expect(parsed).not.toBeNull();

  if (!parsed) {
    return;
  }

  const renderSymbol = (index: number) => {
    const component = parsed.components[index];
    const geometry = segmentGeometry(component.from, component.to, parsed.layout);

    return renderToStaticMarkup(
      createElement(
        "svg",
        null,
        createElement(CircuitSymbol, {
          component,
          geometry,
          selected: true,
          closed: true,
        }),
      ),
    );
  };

  const batteryHtml = renderSymbol(0);
  const capacitorHtml = renderSymbol(1);
  const resistorHtml = renderSymbol(2);

  expect(batteryHtml).toContain(
    '<rect class="circuit-selection" x="-20" y="-19" width="40" height="38" rx="6"></rect>',
  );
  expect(capacitorHtml).toContain(
    '<rect class="circuit-selection" x="-20" y="-19" width="40" height="38" rx="6"></rect>',
  );
  expect(capacitorHtml).toContain('<line x1="-6.5" y1="-14" x2="-6.5" y2="14"></line>');
  expect(capacitorHtml).toContain('<line x1="6.5" y1="-14" x2="6.5" y2="14"></line>');
  expect(capacitorHtml).toContain('x2="-7.4"');
  expect(capacitorHtml).toContain('x1="7.4"');
  expect(resistorHtml).toContain('y="-13"');
  expect(resistorHtml).toContain('height="26"');
});

test("treats switch with id toString or __proto__ and closed false as open", () => {
  const html = renderCircuit({
    title: "Chaves com identificadores reservados",
    components: [
      { id: "bat", type: "battery", from: [0, 2], to: [0, 0], label: "E" },
      {
        id: "toString",
        type: "switch",
        from: [0, 0],
        to: [2, 0],
        label: "S1",
        closed: false,
      },
      {
        id: "__proto__",
        type: "switch",
        from: [2, 0],
        to: [2, 2],
        label: "S2",
        closed: false,
      },
      { id: "lamp", type: "bulb", from: [2, 2], to: [0, 2], label: "L1" },
    ],
  });

  expect(html).toContain(
    'data-component="toString" data-type="switch" data-closed="false"',
  );
  expect(html).toContain(
    'data-component="__proto__" data-type="switch" data-closed="false"',
  );
  expect(html).not.toContain('data-closed="true"');
  expect(html).toContain('data-conducting="false"');
  expect(html).toContain("Chave S1 (aberta)");
  expect(html).toContain("Chave S2 (aberta)");
  expect(html).toContain("Chave aberta — ramo interrompido.");
  expect(html).toContain("Fechar chave");
});

test("expands horizontal SVG padding so long side-edge component labels stay inside viewBox", () => {
  const item = {
    title: "Célula galvânica e capacitor",
    components: [
      {
        id: "pilha",
        type: "battery",
        from: [0, 2],
        to: [0, 0],
        label: "Pilha Zn/Cu",
        value: "1,10 V",
      },
      {
        id: "cap",
        type: "capacitor",
        from: [0, 0],
        to: [2, 0],
        label: "C₁ (cheio)",
        value: "6 μF · 9 V → 6 V",
      },
      {
        id: "barra",
        type: "resistor",
        from: [2, 0],
        to: [2, 2],
        label: "Barra (ε = BLv)",
        value: "R = 4 Ω",
      },
      { type: "wire", from: [2, 2], to: [0, 2] },
    ],
  };
  const parsed = parseCircuit(item);

  expect(parsed).not.toBeNull();

  if (!parsed) {
    return;
  }

  expect(parsed.layout.padX).toBeGreaterThan(76);
  expect(parsed.layout.width).toBeGreaterThan(parsed.cols * parsed.layout.cellX + 152);

  const html = renderCircuit(item);
  const viewBox = /viewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(html);

  expect(viewBox).not.toBeNull();

  const viewWidth = Number(viewBox?.[1] ?? 0);
  const pilhaMatch =
    /<text class="circuit-label" x="([0-9.]+)"[^>]*>Pilha Zn\/Cu<\/text>/.exec(html);
  const barraMatch =
    /<text class="circuit-label" x="([0-9.]+)"[^>]*>Barra \(ε = BLv\)<\/text>/.exec(
      html,
    );

  expect(pilhaMatch).not.toBeNull();
  expect(barraMatch).not.toBeNull();
  expect(Number(pilhaMatch?.[1] ?? 0)).toBeGreaterThanOrEqual(90);
  expect(Number(barraMatch?.[1] ?? 0) + 120).toBeLessThanOrEqual(viewWidth);

  const leftLongCap = parseCircuit({
    components: [
      {
        id: "c1",
        type: "capacitor",
        from: [0, 2],
        to: [0, 0],
        label: "C₁ (cheio)",
        value: "6 μF · 9 V → 6 V",
      },
      { type: "wire", from: [0, 0], to: [2, 0] },
      { type: "wire", from: [2, 0], to: [2, 2] },
      { type: "wire", from: [2, 2], to: [0, 2] },
    ],
  });

  expect(leftLongCap).not.toBeNull();
  expect(leftLongCap?.layout.padX).toBeGreaterThanOrEqual(150);

  const rightOnly = parseCircuit({
    components: [
      { type: "wire", from: [0, 2], to: [0, 0] },
      { type: "wire", from: [0, 0], to: [2, 0] },
      {
        id: "barra",
        type: "resistor",
        from: [2, 0],
        to: [2, 2],
        label: "Barra (ε = BLv)",
      },
      { type: "wire", from: [2, 2], to: [0, 2] },
    ],
  });

  expect(rightOnly).not.toBeNull();
  expect(rightOnly?.layout.padX).toBe(76);
  expect(rightOnly?.layout.width).toBeGreaterThan(2 * 128 + 152);
});
