import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { sections } from "../../src/pages/writing/prompt/sections";
import { PromptReading } from "../../src/pages/writing/support";
import { Material } from "../../src/ui/material";
import { paragraph, source } from "./index";

const lead = paragraph("Escreva um texto dissertativo sobre o tema:");
const title = "Desenvolvimento de energia nuclear: as vantagens superam os riscos?";
const theme = { type: "heading", level: 3, text: title, id: "tema" } as const;

test("Santa Casa keeps the writing task, its theme and anchor in one card", () => {
  const parts = sections([paragraph("Trecho."), source("AIEA"), lead, theme]);
  const task = parts[1];
  const html = renderToStaticMarkup(
    <PromptReading blocks={task?.blocks ?? []} assets={[]} />,
  );

  expect(parts).toHaveLength(2);
  expect(task?.title).toBe("Orientação de escrita");
  expect(html).toContain('class="assessmentTheme"');
  expect(html).toContain(`<p class="themeSubject" id="tema">${title}</p>`);
  expect(html).not.toContain("<h3");
});

test("a genuine heading after a complete instruction and nested titles keep their IDs", () => {
  const text = { ...theme, text: "Texto B:", id: "texto-b" };
  const subtitle = { ...theme, text: "O que é pós-verdade?", id: "obra" };
  const poem = { type: "quote", text: "Verso 1\nVerso 2" } as const;
  const parts = sections([paragraph("Leia os textos."), text, subtitle, poem]);

  expect(parts).toHaveLength(2);
  expect(parts[1]?.anchor).toBe("texto-b");
  expect(parts[1]?.blocks).toEqual([{ ...subtitle, level: 4 }, poem]);
});

test("a leading H4 and its H3 identify the same material in Unicamp's collection", () => {
  const collection = {
    ...theme,
    level: 4,
    text: "Coletânea comum a ambas as propostas",
    id: "coletanea",
  } as const;
  const excerpt = { ...theme, text: "Texto 1", id: "texto-1" };
  const credit = source("Instituto de pesquisa");
  const body = paragraph("A inteligência artificial generativa.");
  const material = [collection, excerpt, body, credit];

  for (const preceding of [[], [paragraph("Leia a coletânea.")]]) {
    const parts = sections([...preceding, ...material]);
    const card = parts.at(-1);

    expect(parts).toHaveLength(preceding.length + 1);
    expect(card?.title).toBe(excerpt.text);
    expect(card?.anchor).toBe("texto-1");
    expect(card?.group).toEqual(collection);
    expect(card?.blocks).toEqual([body, credit]);
  }
});

test("Fuvest figures printed before their labels keep their works and sources", () => {
  const image: ContentBlock = {
    type: "figure",
    layout: "full",
    asset: { alt: "Momentos de ócio", key: "media/arte" },
  };
  const credit = source("Irving Ramsey Wiles");
  const label = paragraph("Texto 4");
  const blocks = [paragraph("Texto anterior."), source("Autor"), image, label, credit];
  const parts = sections(blocks);

  expect(parts[0]?.blocks).toHaveLength(2);
  expect(parts[1]).toMatchObject({ title: "Texto 4", blocks: [image, credit] });
  const html = renderToStaticMarkup(<Material blocks={blocks} support />);

  expect(html.indexOf(">Texto 4</h3>")).toBeLessThan(html.indexOf("Momentos de ócio"));
  expect(html.indexOf("Momentos de ócio")).toBeLessThan(html.indexOf("Irving"));
});

test("a marked writing command starts a separate sheet after support and a credit", () => {
  const heading = { type: "heading", level: 2, text: "Texto de apoio" } as const;
  const task = {
    type: "paragraph",
    role: "question",
    text: "Discuta o tema.",
  } as const;
  const passage = paragraph("Material da prova.");
  const credit = source("UERJ");
  expect(sections([heading, passage, credit, task])).toEqual([
    { title: heading.text, blocks: [passage, credit] },
    { title: "Orientação de escrita", blocks: [task] },
  ]);
  expect(sections([heading, task])).toEqual([
    { title: "Orientação de escrita", blocks: [task] },
  ]);
});
