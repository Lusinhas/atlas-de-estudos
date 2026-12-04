import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { LessonBody, lessonViews, outline } from "../../src/pages/learn/reader";
import { exampleText } from "../../src/pages/learn/reader/practice/prompt";
import { question } from "./index";

test("a worked example separates the situation from the final question and answer", () => {
  const context = "Na placa lê-se “¿Traes tu documento?”. Joana tem 13 anos.";
  const command = "O que ela deve apresentar? Com quem precisa vir?";
  const blocks: ContentBlock[] = [
    { type: "heading", level: 2, text: "Exemplo" },
    question(`${context} ${command}`),
    { type: "list", ordered: true, items: ["Leia a regra de idade."] },
    { type: "callout", tone: "success", title: "Resposta", text: "Com um adulto." },
  ];
  const view = lessonViews(outline(blocks)).exemplos;
  const html = renderToStaticMarkup(<LessonBody parts={view} assets={[]} />);

  expect(html).toContain(`class="paragraph lead">${context}</p>`);
  expect(html).toContain(`class="paragraph question">${command}</p><ol>`);
  expect(html.indexOf("Leia a regra de idade.")).toBeLessThan(html.indexOf("Resposta"));
  expect(html).toContain("Com um adulto.");
});

test("an authored scene, a standalone command and mathematical notation stay intact", () => {
  const scene = { type: "paragraph", role: "lead", text: "Observe a sala." } as const;
  const command = question("Qual é o resultado? Por quê?");
  const value = String.raw`A placa registra \(\text{Medida. A confirmar: } 4\).`;
  const instruction = "Calcule o dobro.";

  expect(exampleText([command])).toEqual([command]);
  expect(exampleText([scene, command])).toEqual([scene, command]);
  expect(exampleText([question(`${value} ${instruction}`)])).toEqual([
    { ...scene, text: value },
    question(instruction),
  ]);
});

test("named worked examples retain anchors and join existing examples only in Examples", () => {
  const heading = {
    type: "heading",
    level: 2,
    id: "exemplo-aplicado-1",
    text: "Exemplo resolvido · O aviso na entrada",
  } as const;
  const example: ContentBlock[] = [
    heading,
    { type: "paragraph", role: "lead", text: "A porta abre às oito." },
    question("A que horas se entra?"),
    { type: "list", ordered: true, items: ["Localize a hora."] },
    { type: "callout", tone: "success", title: "Resposta", text: "Às oito." },
  ];
  const old: ContentBlock[] = [
    { type: "heading", level: 2, text: "Leitura de avisos" },
    { type: "callout", tone: "info", title: "Exemplo", text: "Outro aviso." },
  ];
  const views = lessonViews(outline([...old, ...example]));
  const html = renderToStaticMarkup(<LessonBody parts={views.exemplos} assets={[]} />);

  expect(views.exemplos.map((part) => part.id)).toEqual(["aula-secao-1", heading.id]);
  expect(views.teoria.map((part) => part.id)).not.toContain(heading.id);
  expect(lessonViews(outline(example)).teoria).toHaveLength(0);
  expect(html).toContain(`id="${heading.id}"`);
  expect(html).toContain("O aviso na entrada");
  expect(html).toContain("Às oito.");
});
