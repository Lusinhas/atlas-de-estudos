import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";
import { Material, SupportingMaterial } from "../../src/ui/material";

const title = (text: string, id?: string): ContentBlock => ({
  type: "heading",
  level: 3,
  text,
  id,
});
const body = (text: string): ContentBlock => ({
  type: "paragraph",
  role: "body",
  text,
});
const source = (text: string): ContentBlock => ({ type: "source", text });

test("o exemplo longo se abre pelo título da obra e mantém a pergunta fora do controle", () => {
  const context = [
    body("Instrução: leia a crônica."),
    title("[i]Um gênio chamado Marílson[/i]", "obra"),
    body("Marílson seguiu correndo. ".repeat(55)),
    source("Fernando Soléra"),
  ];
  const html = renderToStaticMarkup(
    <>
      <SupportingMaterial assets={[]} blocks={context} example />
      <Material
        support
        blocks={[{ type: "paragraph", role: "question", text: "Qual foi a prova?" }]}
      />
    </>,
  );

  expect(html.match(/Um gênio chamado Marílson/gu)).toHaveLength(1);
  expect(html.indexOf("Instrução:")).toBeLessThan(html.indexOf("<details"));
  expect(html).toContain(
    '<h3 id="obra" class="documentTitle" data-uniform-emphasis="true"><em>Um gênio chamado Marílson</em></h3>',
  );
  expect(html).not.toContain("<details open");
  expect(html.indexOf("Fernando Soléra")).toBeLessThan(html.indexOf("</details>"));
  expect(html.indexOf("</details>")).toBeLessThan(html.indexOf("Qual foi a prova?"));
  expect(html).not.toContain("Material de apoio");
});

test("a questão direta conserva o controle aberto e não combina dois documentos vizinhos", () => {
  const one = renderToStaticMarkup(
    <SupportingMaterial
      assets={[]}
      blocks={[title("Um artigo"), body("Primeiro parágrafo."), source("Jornal")]}
    />,
  );
  expect(one).toContain("<details open");
  expect(one).toContain("Recolher texto");
  const two = renderToStaticMarkup(
    <SupportingMaterial
      assets={[]}
      example
      blocks={[
        title("Primeira obra"),
        body("[i]Primeiro verso\nSegundo verso[/i]"),
        source("Autor A"),
        title("Segunda obra"),
        body("Texto sem fonte."),
      ]}
    />,
  );
  expect(two.match(/class="readingDocument"/gu)).toHaveLength(2);
  expect(two).toContain("Primeiro verso\nSegundo verso");
  expect(two.indexOf("Autor A")).toBeLessThan(two.indexOf("</section>"));
  expect(two.indexOf("Segunda obra")).toBeGreaterThan(two.indexOf("</section>"));
});

test("subtítulos, autoria anterior ao corpo e imagem com legenda preservam a ordem", () => {
  const blocks: ContentBlock[] = [
    title("Lugares"),
    source("Mara Silva"),
    title("Sul"),
    body("Trecho um."),
    title("Norte"),
    {
      type: "figure",
      layout: "wide",
      asset: { key: "media/norte.webp", alt: "Mapa", caption: "Região Norte" },
    },
    body("Trecho dois."),
    source("Atlas de Geografia"),
  ];
  const html = renderToStaticMarkup(
    <SupportingMaterial assets={[]} blocks={blocks} example />,
  );

  for (const name of [
    "Lugares",
    "Mara Silva",
    "Sul",
    "Trecho um.",
    "Norte",
    "Região Norte",
    "Trecho dois.",
    "Atlas de Geografia",
  ]) {
    expect(html).toContain(name);
  }

  expect(html.match(/class="readingDocument"/gu)).toHaveLength(1);
  expect(html).toContain('class="documentTitle">Lugares</h3>');
  expect(html.indexOf("Lugares")).toBeLessThan(html.indexOf("Mara Silva"));
  expect(html.indexOf("Mara Silva")).toBeLessThan(html.indexOf("Trecho um."));
});

test("título sem corpo, comando e cabeçalho de outra leitura não são usados como crédito", () => {
  const blocks = [
    title("Título isolado"),
    { type: "divider" } as const,
    title("Crônica"),
    body("Parágrafo"),
    source("Fonte"),
    { type: "paragraph", role: "question", text: "Explique a afirmação." } as const,
  ];
  const html = renderToStaticMarkup(<Material blocks={blocks} support />);
  expect(html.indexOf("Título isolado")).toBeLessThan(
    html.indexOf('class="readingDocument"'),
  );
  expect(html.indexOf("Explique a afirmação.")).toBeGreaterThan(
    html.indexOf("</section>"),
  );
});

test("ênfase apenas em uma palavra do título permanece em itálico", () => {
  const html = renderToStaticMarkup(
    <SupportingMaterial
      example
      assets={[]}
      blocks={[
        title("O sentido de [i]voz[/i]"),
        body("Um parágrafo."),
        source("Autora"),
      ]}
    />,
  );
  expect(html).toContain("O sentido de <em>voz</em>");
  expect(html).not.toContain("data-uniform-emphasis");
});

test("Unesp 2016: instrução, título e fonte impressos como parágrafos", () => {
  const blocks = [
    body(
      "Para responder às questões de [b]10[/b] a [b]13[/b], leia o seguinte verbete:",
    ),
    body("Crônica"),
    body("Texto jornalístico desenvolvido de forma livre e pessoal."),
    body("([i]Dicionário de comunicação[/i], 1978.)"),
  ];

  for (const example of [false, true]) {
    const html = renderToStaticMarkup(
      <SupportingMaterial assets={[]} blocks={blocks} example={example} />,
    );
    expect(html).toContain('class="paragraph body readingLead"');
    expect(html.match(/class="documentTitle">Crônica</gu)).toHaveLength(1);
    expect(html).toContain('class="supportAttribution"');
    expect(html).toContain("<em>Dicionário de comunicação</em>, 1978.)");
    expect(html.indexOf("Para responder")).toBeLessThan(
      html.indexOf("readingDocument"),
    );
  }
});
