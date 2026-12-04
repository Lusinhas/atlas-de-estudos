import { expect, test } from "bun:test";

import { essayReading, questionReading } from "../../src/archive/grouping";
import { heading, paragraph, source } from "./index";

test("os dados do apoio começam pelo título compartilhado da prova", () => {
  const title = heading("Instruções de Física");
  const content = [paragraph("Use o valor indicado."), source];
  const section = {
    context: [...content, title],
    statement: [paragraph("Determine:")],
  };

  expect(questionReading(section).context).toEqual([title, ...content]);
  expect(
    questionReading({ ...section, context: [...content, heading("Figura A")] }),
  ).toHaveProperty("context", [...content, heading("Figura A")]);
});

test("a oficina mantém os materiais e o comando na ordem editorial", () => {
  const title = heading("Coletânea comum a ambas as propostas");
  const proposal = heading("[b]PROPOSTA 1[/b]", 3);
  const text = "Escreva, no mínimo, 20 linhas, com letra legível.";
  const command = { type: "source", text };
  const original = { context: [source, title, proposal, command] };

  expect(essayReading(original).context).toEqual([
    title,
    source,
    proposal,
    { type: "paragraph", role: "question", text },
  ]);
  expect(
    essayReading({ context: [{ ...command, provider: "Arquivo" }] }).context,
  ).toEqual([{ ...command, provider: "Arquivo" }]);
});

test("associa os dois rótulos ao recorte composto verificado", () => {
  const labels = [paragraph("Texto 1"), paragraph("Texto 2")];
  const asset = { key: "media/47a7bb0a4788f6a7680ec7ff.webp", alt: "Figura" };
  const figure = { type: "figure", asset };
  const original = { context: [...labels, figure, source], statement: [] };

  expect(questionReading(original).context).toEqual([
    { ...figure, label: "Texto 1 (à esquerda) e Texto 2 (à direita)" },
    source,
  ]);
  const context = [...labels, { ...figure, asset: { ...asset, key: "outro.webp" } }];

  expect(questionReading({ ...original, context }).context).toEqual(context);
});
