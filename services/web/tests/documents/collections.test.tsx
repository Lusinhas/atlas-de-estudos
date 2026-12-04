import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";
import { SupportingMaterial } from "../../src/ui/material";

const text = (value: string): ContentBlock => ({
  type: "paragraph",
  role: "body",
  text: value,
});

test("Unesp: o soneto XLVII mantém a instrução antes do cartão com estrofes, crédito e notas", () => {
  const stanzas = [
    "Que inflexível se mostra, que constante\nSe vê este penhasco! já ferido\nDo proceloso[sup]1[/sup] vento, e já batido\nDo mar que nele quebra a cada instante!",
    "Não vi, nem hei de ver mais semelhante\nRetrato dessa ingrata, a que o gemido",
    "Tal és, ingrata Nise; a rebeldia\nQue vês nesse penhasco, essa dureza,",
    "Mas que diversa é tua natureza!\nDos contínuos excessos da porfia[sup]2[/sup],\nRecobras outra vez maior fereza[sup]3[/sup].",
  ];
  const parts: ContentBlock[] = [
    {
      type: "heading",
      level: 3,
      text: "Para responder às questões de [b]01[/b] a [b]05[/b], leia o soneto “XLVII” do poeta Cláudio Manuel da Costa.",
    },
    ...stanzas.map((stanza) => ({ type: "quote" as const, text: stanza })),
    {
      type: "source",
      text: "(Domício Proença Filho (org.). A poesia dos inconfidentes, 2002.)",
    },
    ...["¹ proceloso: tempestuoso.", "² porfia: obstinação.", "³ fereza: dureza."].map(
      (note) => ({ type: "paragraph" as const, role: "note" as const, text: note }),
    ),
  ];

  for (const example of [false, true]) {
    const html = renderToStaticMarkup(
      <SupportingMaterial blocks={parts} assets={[]} example={example} />,
    );
    expect(html.match(/class="readingDocument"/gu)).toHaveLength(1);
    expect(html.indexOf("XLVII")).toBeLessThan(html.indexOf("readingDocument"));
    expect(html.match(/role="doc-noteref"/gu)).toHaveLength(3);
    expect(html.match(/<blockquote class="supportQuote">/gu)).toHaveLength(1);
    expect(html.match(/<\/p>/gu)?.length).toBeGreaterThanOrEqual(6);
    expect(html).not.toContain('class="excerpt"');
    expect(html.indexOf("Domício")).toBeLessThan(html.indexOf("Vocabulário"));
    expect(html).toContain("constante\nSe vê este penhasco!");

    for (const [, id] of html.matchAll(/href="#([^"]+)"/gu)) {
      expect(html).toContain(`id="${id}"`);
    }
  }
});

test("dois excertos sem títulos ficam em cartões diferentes segundo as suas fontes", () => {
  const html = renderToStaticMarkup(
    <SupportingMaterial
      assets={[]}
      blocks={[
        text("Primeiro parágrafo da primeira obra."),
        { type: "source", text: "Fonte primeira" },
        text("Trecho da segunda obra."),
        { type: "source", text: "Fonte segunda" },
      ]}
    />,
  );
  const cards = html.split('class="readingDocument"').slice(1);
  expect(cards).toHaveLength(2);
  expect(cards[0]).toContain("Fonte primeira");
  expect(cards[0]).not.toContain("segunda obra");
  expect(cards[1]).toContain("Fonte segunda");
});

test("seções numeradas conservam imagem, legenda e crédito no cartão de cada texto", () => {
  const html = renderToStaticMarkup(
    <SupportingMaterial
      assets={[]}
      blocks={[
        { type: "heading", level: 3, text: "[b]Texto I[/b]" },
        {
          type: "figure",
          layout: "wide",
          asset: {
            key: "media/mural.webp",
            alt: "Mural de Denilson Baniwa",
            caption: "Repovoamento da memória de uma cidade-floresta.",
          },
        },
        { type: "source", text: "Denilson Baniwa, 2021." },
        { type: "heading", level: 3, text: "[b]Texto II[/b]" },
        { type: "quote", text: "As memórias e tradições." },
        { type: "source", text: "Projeto Vidas Indígenas." },
      ]}
    />,
  );
  const cards = html.split('class="readingDocument"').slice(1);
  expect(cards).toHaveLength(2);
  expect(cards[0]).toContain("Mural de Denilson Baniwa");
  expect(cards[0]).toContain("cidade-floresta");
  expect(cards[0]).not.toContain("Projeto Vidas Indígenas");
  expect(cards[1]).toContain("Projeto Vidas Indígenas");
});

test("instruções autônomas precedem o documento sem consumir o título da obra", () => {
  for (const instruction of [
    "Leia o texto para responder às questões.",
    "Use os textos a seguir para responder à questão.",
    "Para responder aos itens, utilize a seguinte crônica.",
  ]) {
    const html = renderToStaticMarkup(
      <SupportingMaterial
        example
        assets={[]}
        blocks={[
          text(instruction),
          { type: "heading", level: 3, text: "A visita", id: "visita" },
          text("Uma passagem da obra."),
          { type: "source", text: "Fonte original." },
        ]}
      />,
    );
    expect(html.indexOf(instruction)).toBeLessThan(html.indexOf("readingDocument"));
    expect(html.indexOf("readingDocument")).toBeLessThan(html.indexOf('id="visita"'));
  }
});
