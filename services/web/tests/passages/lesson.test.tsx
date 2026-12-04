import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Contents,
  LessonBody,
  lessonViews,
  outline,
} from "../../src/pages/learn/reader";

const blocks: ContentBlock[] = [
  { type: "heading", level: 2, text: "Como uma caminhada pode terminar na partida?" },
  {
    type: "paragraph",
    role: "body",
    text: "Faça a experiência com o dedo sobre a mesa.",
  },
  {
    type: "heading",
    level: 4,
    id: "aula-secao-2",
    text: "A mochila está parada para quem?",
  },
  {
    type: "paragraph",
    role: "body",
    text: "Imagine uma mochila sobre o banco do ônibus.",
  },
  { type: "heading", level: 4, id: "aula-secao-4", text: "Onde fica o zero?" },
  {
    type: "paragraph",
    role: "body",
    text: "Imagine uma fita métrica.\n\nA posição, escrita \\(x\\), localiza a pessoa.",
  },
  {
    type: "figure",
    layout: "wide",
    asset: { key: "media/eixo.webp", alt: "Eixo do corredor" },
  },
  { type: "paragraph", role: "body", text: "Um tópico sem título." },
  {
    type: "callout",
    title: "Para lembrar",
    tone: "info",
    text: "Compare os extremos.",
  },
];

test("walking theory keeps the introduction outside its list and preserves each heading", () => {
  const parts = outline(blocks, { start: 0, end: 8, breaks: [7] });
  const { teoria } = lessonViews(parts);
  const body = renderToStaticMarkup(<LessonBody parts={teoria} assets={[]} />);
  const contents = renderToStaticMarkup(<Contents parts={teoria} />);
  const list = body.match(/<ul class="lessonTopics">(.*?)<\/ul>/s)?.[1] ?? "";
  const items = list.match(/<li>.*?<\/li>/gs) ?? [];

  expect(body.indexOf("Faça a experiência")).toBeLessThan(body.indexOf(list));
  expect(items).toHaveLength(3);
  expect(items[0]).toContain('id="aula-secao-2"');
  expect(items[0]).toContain("A mochila está parada para quem?");
  expect(items[0]).toContain("Imagine uma mochila");
  expect(items[1]).toContain('id="aula-secao-4"');
  expect(items[1]).toContain('fita métrica.</p><p class="paragraph body">A posição');
  expect(items[1]).toContain("<math");
  expect(items[1]).toContain('alt="Eixo do corredor"');
  expect(items[1]).toContain("</p><hr/><figure>");
  expect(items[2]).toContain("Um tópico sem título.");
  expect(items[2]).not.toContain("<h");
  expect(body.indexOf("Para lembrar")).toBeGreaterThan(body.indexOf("</ul>"));
  expect(contents).toContain('href="#aula-secao-2"');
  expect(contents).toContain('href="#aula-secao-4"');
  expect(contents).not.toContain("Um tópico sem título.");
});

test("ordinary chapter headings are not inferred to be introduction topics", () => {
  const body = renderToStaticMarkup(<LessonBody parts={outline(blocks)} assets={[]} />);

  expect(body).not.toContain('class="lessonTopics"');
  expect(body).toContain("A mochila está parada para quem?");
  expect(body).toContain('id="aula-secao-4"');
});
