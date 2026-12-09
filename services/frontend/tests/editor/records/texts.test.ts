import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { columns } from "~/features/editor/records/columns";
import { join, split, Texts } from "~/features/editor/texts";

const context = [
  { type: "paragraph", text: "Leia os textos.", role: "instruction" },
  { type: "heading", text: "Texto I", level: 3 },
  { type: "paragraph", text: "Primeiro parágrafo." },
  { type: "paragraph", text: "Segundo parágrafo." },
  { type: "source", text: "Jornal", url: "https://example.test" },
  { type: "figure", asset: { key: "escala.svg", alt: "Escala" } },
];

test("os textos de apoio voltam ao mesmo formato quando nada muda", () => {
  const texts = split(context);

  expect(texts.map((text) => text.title)).toEqual(["", "Texto I"]);
  expect(texts[1].parts.map((part) => part.kind)).toEqual(["text", "block", "block"]);
  expect(join(texts)).toEqual(context);
});

test("um texto antigo em texto simples vira parágrafos editáveis", () => {
  const [text] = split("Primeiro.\n\nSegundo.");

  expect(text.parts).toHaveLength(1);
  expect(join([text])).toEqual([
    { type: "paragraph", text: "Primeiro." },
    { type: "paragraph", text: "Segundo." },
  ]);
});

test("um texto editado grava título e parágrafos como blocos", () => {
  const [, first] = split(context);
  const [text] = first.parts;
  const edited = {
    ...first,
    title: "Texto 1",
    parts: [{ ...text, value: "Novo início.\n\nNovo fim." }, ...first.parts.slice(1)],
  };

  expect(join([edited])).toEqual([
    { type: "heading", text: "Texto 1", level: 3 },
    { type: "paragraph", text: "Novo início." },
    { type: "paragraph", text: "Novo fim." },
    context[4],
    context[5],
  ]);
});

test("o editor mostra campos de texto, não JSON, e guarda o valor original", () => {
  const html = renderToStaticMarkup(
    createElement(Texts, {
      id: "apoio",
      label: "Textos de apoio",
      name: "context",
      value: context,
    }),
  );

  expect(html).toContain("<legend>Textos de apoio</legend>");
  expect(html).toContain('value="Texto I"');
  expect(html).toContain("Primeiro parágrafo.\n\nSegundo parágrafo.</textarea>");
  expect(html).toContain("Imagem: Escala");
  expect(html).toContain("Fonte: Jornal");
  expect(html).not.toContain("&quot;type&quot;: &quot;paragraph&quot;</textarea>");
  expect(html).toContain('<input type="hidden" name="context"');
});

test("a coluna Tipo dos arquivos usa nomes legíveis", () => {
  const kind = columns("arquivos").cells.find((column) => column.label === "Tipo");

  expect(kind?.value({ mime: "image/svg+xml" }, "")).toBe("Imagem SVG");
  expect(kind?.value({ mime: "image/png" }, "")).toBe("Imagem PNG");
  expect(kind?.value({ mime: "application/x-desconhecido" }, "")).toBe(
    "application/x-desconhecido",
  );
});
