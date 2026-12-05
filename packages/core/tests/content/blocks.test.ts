import { expect, test } from "bun:test";
import { type BlockActivity, contentSchema, plainTextFromBlocks } from "../../src";

test("subitens e tabelas preservam a ordem de leitura e aplicam padrões", () => {
  const blocks = contentSchema.parse([
    { type: "paragraph", text: "Medidas" },
    {
      type: "subitems",
      items: [
        { label: "a", blocks: [{ type: "list", items: ["Metro", "Segundo"] }] },
        { label: "b", blocks: [{ type: "table", rows: [["m", "s"]] }] },
      ],
    },
    { type: "figure", asset: { alt: "Régua", caption: "Escala linear" } },
  ]);

  expect(blocks[0]).toEqual({ type: "paragraph", role: "body", text: "Medidas" });
  expect(plainTextFromBlocks(blocks)).toBe(
    "Medidas Metro Segundo m s Régua Escala linear",
  );
});

test("o texto de busca aceita tabelas históricas gravadas sem cabeçalho", () => {
  const saved = '[{"type":"table","caption":"Medidas","rows":[["12","centímetros"]]}]';

  expect(plainTextFromBlocks(JSON.parse(saved))).toBe("Medidas 12 centímetros");
});

test("cada tipo de bloco preserva a atividade, inclusive dentro de subitens", () => {
  const activity: BlockActivity = { kind: "exercise", id: "Lista-2", title: "Lista 2" };
  const example: BlockActivity = {
    kind: "example",
    id: "1-a",
    title: "Primeiro cálculo",
    appendTo: activity.id,
    retain: true,
  };
  const blocks = [
    { type: "paragraph", text: "Leia." },
    { type: "heading", level: 2, text: "Aplicação" },
    { type: "quote", text: "Compare." },
    { type: "list", items: ["Alternativa"] },
    { type: "table", rows: [["Medida"]] },
    { type: "figure", asset: { alt: "Triângulo" } },
    { type: "formula", tex: "x + 1" },
    { type: "source", text: "Acervo" },
    { type: "callout", text: "Continue." },
    { type: "divider" },
  ].map((block) => ({ ...block, activity: example }));
  const subitems = { type: "subitems", items: [{ label: "a", blocks }], activity };
  const parsed = contentSchema.parse([subitems]);

  expect(parsed[0]?.activity).toEqual(activity);
  expect(parsed[0]?.type).toBe("subitems");

  if (parsed[0]?.type === "subitems") {
    expect(parsed[0].items[0]?.blocks.map((block) => block.activity)).toEqual(
      blocks.map(() => example),
    );
  }
});

test("a atividade exige categoria, título legível e âncoras seguras", () => {
  const activity = { kind: "example", id: "exemplo-1", title: "Exemplo" };
  const block = { type: "paragraph", text: "Observe." };
  const anchors = ["", "dois itens", "ação", "../alvo", "a#b", "a".repeat(121)];

  for (const field of ["id", "appendTo"]) {
    for (const value of anchors) {
      const invalid = { ...activity, [field]: value };
      expect(contentSchema.safeParse([{ ...block, activity: invalid }]).success).toBe(
        false,
      );
    }
  }

  for (const invalid of [
    { title: "  " },
    { title: "x".repeat(201) },
    { kind: "task" },
    { retain: true },
    { retain: false, appendTo: "exemplo-2" },
  ]) {
    const input = { ...block, activity: { ...activity, ...invalid } };
    expect(contentSchema.safeParse([input]).success).toBe(false);
  }
});

test("subitens com campos inválidos falham na fronteira do conteúdo", () => {
  expect(
    contentSchema.safeParse([
      { type: "subitems", items: [{ label: "a", blocks: [{ type: "figure" }] }] },
    ]).success,
  ).toBe(false);
});

test("referências cíclicas e endereços executáveis não entram no conteúdo", () => {
  const children: unknown[] = [];
  const block = { type: "subitems", items: [{ label: "a", blocks: children }] };
  children.push(block);

  expect(contentSchema.safeParse(children).success).toBe(false);
  const source = { type: "source", url: "javascript:void(0)" };
  expect(contentSchema.safeParse([source]).success).toBe(false);
});
