import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LessonBody, outline } from "../../src/pages/learn/reader";
import { ReadingPanel } from "../../src/pages/learn/reader/panels";
import { exercise, theory } from "./index";

test("SSR includes the entire solution inside a closed native disclosure", () => {
  const html = renderToStaticMarkup(
    <LessonBody parts={outline([...theory, ...exercise])} assets={[]} />,
  );

  expect(html).toContain('<h2 id="aula-secao-1"');
  expect(html).toContain("Qual é a relação expressa?");
  const disclosure = html.match(/<details class="lessonSolution">(.*?)<\/details>/s);

  expect(disclosure?.[1]).toContain("Conferir o raciocínio");
  expect(disclosure?.[1]).toContain("Examine as duas orações.");
  expect(disclosure?.[1]).toContain("É concessiva.");
});

test("published sources include links in server-rendered HTML", () => {
  const parts = outline([
    {
      type: "source",
      text: "Editora · Primeira leitura · Apresenta o assunto.",
      page: 8,
      accessedAt: "2024-03-01",
      url: "https://example.org/a",
    },
    { type: "source", text: "Editora · Segunda leitura", url: "https://example.org/b" },
  ]);
  const html = renderToStaticMarkup(<LessonBody parts={parts} assets={[]} />);

  expect(html).toMatch(/<details[^>]*class="readingPanel lessonSources"><summary>/);
  const summary = html.match(/<summary>(.*?)<\/summary>/s)?.[1];

  expect(summary?.replace(/<[^>]+>/g, "")).toBe("Fontes da aula");
  const link = html.match(/<a href="https:\/\/example.org\/a".*?<\/a>/s)?.[0];

  expect(link).toContain("Primeira leitura");
  expect(link).toContain("<small>Editora</small>");
  expect(html).toContain("Página 8 · Consulta em 2024-03-01");
  expect(html).toContain("Apresenta o assunto.");
  expect(html).toContain('href="https://example.org/b"');
});

test("reading panels preserve anchor aliases inside the icon and share one shell", () => {
  const html = renderToStaticMarkup(
    <ReadingPanel
      className="lessonNotes"
      title="Minhas anotações"
      icon="write"
      aliases={["anotacao"]}
    >
      <p>Anotação sobre a aula</p>
    </ReadingPanel>,
  );

  expect(html).toContain('<details class="readingPanel lessonNotes"><summary>');
  expect(html).toMatch(/class="sourceMark"><span[^>]*id="anotacao"/);
  expect(html).toContain('<strong class="sourceLabel">Minhas anotações</strong>');
  expect(html).toContain('</summary><div class="foldBody"><p>Anotação sobre a aula');
});

test("a revisão associa respostas numeradas e conserva o gabarito coletivo antigo", () => {
  const review = (text: string) =>
    renderToStaticMarkup(
      <LessonBody
        assets={[]}
        parts={outline([
          { type: "heading", level: 3, text: "Revisão" },
          { type: "list", ordered: false, items: ["Qual o fator?", "Qual o resto?"] },
          { type: "callout", title: "Conferência", tone: "info", text },
        ])}
      />,
    );
  const separate = review("1. O fator linear.\n\n2. Resto zero.");

  expect(separate.match(/<details>/gu)).toHaveLength(2);
  expect(separate.indexOf("O fator linear.")).toBeLessThan(
    separate.indexOf("Qual o resto?"),
  );
  expect(review("Resto zero, portanto a divisão é exata.")).toContain(
    "Conferir respostas",
  );
});
