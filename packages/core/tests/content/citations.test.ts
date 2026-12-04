import { expect, test } from "bun:test";
import { joinSourceContinuation } from "@atlas/core/citations";
import type { BlockActivity, ParagraphBlock, SourceBlock } from "../../src";

function body(text: string): ParagraphBlock {
  return { type: "paragraph", role: "body", text };
}

function source(text: string): SourceBlock {
  return { type: "source", text, provider: "Arquivo", page: 14 };
}

test("o nome de quem traduziu conserva a continuação, a marcação e os créditos", () => {
  const credit = source("São Paulo, 1980, tradução: Ana Maria");
  const tail = body("da Costa Melo.");
  const joined = joinSourceContinuation(credit, tail);

  expect(joined).toEqual({ ...credit, text: `${credit.text} da Costa Melo.` });
  expect(credit.text).toBe("São Paulo, 1980, tradução: Ana Maria");
});

test("notas, instituições e créditos fotográficos mantêm a tipografia original", () => {
  const fragments = [
    ["Atlas, 1997", "(Adaptado)."],
    ["Artigo, 2020 (Traduzido e", "adaptado)."],
    ["[i]Relatório.[/i] Instituto", "de Estudos de História (IEH)[i].[/i]"],
    ["Disponível no acervo - Foto: LUZ", "PRODUÇÕES/ Marta Silva."],
  ] as const;

  for (const [credit, fragment] of fragments) {
    const joined = joinSourceContinuation(source(credit), body(fragment));

    expect(joined?.text).toBe(`${credit} ${fragment}`);
  }
});

test("uma URL interrompida por quebra de linha dispensa espaço depois do hífen", () => {
  const credit = source("Disponível em https://example.org/atlas-");
  const tail = body("de-estudos/.");

  expect(joinSourceContinuation(credit, tail)?.text).toBe(
    "Disponível em https://example.org/atlas-de-estudos/.",
  );
});

test("a junção de créditos respeita o destino e a retenção das atividades", () => {
  const activity: BlockActivity = {
    kind: "example",
    id: "fonte",
    title: "Fontes da régua",
    appendTo: "exemplo-2",
    retain: true,
  };
  const credit = { ...source("Caderno de medidas, 2008"), activity };
  const tail = body("(Adaptado).");
  const same = { ...tail, activity: { ...activity } };
  const another = { ...tail, activity: { ...activity, appendTo: "exemplo-3" } };
  const moved = { ...tail, activity: { ...activity, retain: undefined } };

  expect(joinSourceContinuation(credit, same)?.activity).toEqual(activity);
  expect(joinSourceContinuation(credit, tail)).toBeUndefined();
  expect(joinSourceContinuation(credit, another)).toBeUndefined();
  expect(joinSourceContinuation(credit, moved)).toBeUndefined();
  expect(
    joinSourceContinuation(source("Caderno de medidas, 2008"), same),
  ).toBeUndefined();
});

test("comandos, fontes completas e outros blocos se preservam", () => {
  const credit = source("Edição, tradução: Ana Maria");
  const tail = body("da Costa Melo.");

  expect(
    joinSourceContinuation(credit, body("Sobre as características da fonte.")),
  ).toBeUndefined();
  expect(
    joinSourceContinuation(credit, body("El hallazgo a que se refiere el texto.")),
  ).toBeUndefined();
  expect(
    joinSourceContinuation(credit, body("de onde veio esse argumento?")),
  ).toBeUndefined();
  expect(joinSourceContinuation(source("Tradução: Ana Maria."), tail)).toBeUndefined();
  expect(joinSourceContinuation(source("Pintura, 160 x 200 cm"), tail)).toBeUndefined();
  expect(joinSourceContinuation(credit, { ...tail, role: "question" })).toBeUndefined();
  expect(joinSourceContinuation(credit, source("Outra obra."))).toBeUndefined();
  expect(joinSourceContinuation(undefined, tail)).toBeUndefined();
});
