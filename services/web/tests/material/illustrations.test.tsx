import { expect, test } from "bun:test";
import type { FigureBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Contents,
  LessonBody,
  lessonViews,
  outline,
} from "../../src/pages/learn/reader";

const illustration = {
  type: "figure",
  layout: "wide",
  asset: {
    key: "media/a57c3ce2afd18a8103a12a42.webp",
    alt: "Ilustração de uma célula animal com rótulos em português.",
    caption: "Siga três rótulos para acompanhar uma proteína que vai sair da célula.",
  },
} satisfies FigureBlock;

test("a numbered illustration break retains its image, credit and fragment", () => {
  const credit = "Consultar a ilustração original e os créditos";
  const url = "https://commons.wikimedia.org/wiki/File:Animal_cell_structure_pt.svg";
  const { teoria } = lessonViews(
    outline([
      { type: "heading", level: 2, text: "Organelas" },
      { type: "heading", level: 3, text: "1" },
      { type: "paragraph", role: "note", text: credit },
      { type: "source", text: credit, url },
      illustration,
    ]),
  );
  const body = renderToStaticMarkup(<LessonBody parts={teoria} assets={[]} />);
  const contents = renderToStaticMarkup(<Contents parts={teoria} />);

  expect(body).toContain('id="aula-secao-2"');
  expect(body).toContain("<hr/><figure><img");
  expect(body).toContain(illustration.asset.alt);
  expect(body).toContain(illustration.asset.caption);
  expect(body).toContain(`href="${url}"`);
  expect(contents).not.toContain('href="#aula-secao-2"');
});

test("numeric text sections and authored diagram labels keep their headings", () => {
  const { teoria } = lessonViews(
    outline([
      { type: "heading", level: 3, text: "2" },
      { type: "list", ordered: true, items: ["Identifique a organela."] },
      { type: "heading", level: 3, text: "Figura 1" },
      illustration,
      { type: "heading", level: 3, text: "3", id: "diagrama-tres" },
      illustration,
    ]),
  );
  const body = renderToStaticMarkup(<LessonBody parts={teoria} assets={[]} />);
  const contents = renderToStaticMarkup(<Contents parts={teoria} />);

  expect(body).not.toContain("<hr");
  expect(body).toContain("<ol><li>Identifique a organela.</li></ol>");
  expect(contents).toContain("<span>2</span>");
  expect(contents).toContain("<span>Figura 1</span>");
  expect(contents).toContain('href="#diagrama-tres"');
});

test("persisted image markers keep their targets without adding a second separator", () => {
  const { teoria } = lessonViews(
    outline([
      { type: "heading", level: 2, text: "Micrografia" },
      illustration,
      { type: "divider" },
      { type: "heading", level: 3, text: "1", id: "aula-secao-143" },
      { type: "paragraph", role: "note", text: "Créditos da ilustração" },
      { type: "source", text: "Créditos da ilustração" },
      illustration,
      { type: "heading", level: 3, text: "2", id: "aula-secao-149" },
      { type: "paragraph", role: "body", text: "Examine a primeira hipótese." },
    ]),
  );
  const body = renderToStaticMarkup(<LessonBody parts={teoria} assets={[]} />);
  const contents = renderToStaticMarkup(<Contents parts={teoria} />);

  expect(body).toContain('id="aula-secao-143" class="lessonChapter theory"');
  expect(body).not.toContain("<span>1</span>");
  expect(body.match(/<hr\/>/g)).toHaveLength(1);
  expect(contents).not.toContain('href="#aula-secao-143"');
  expect(contents).toContain('href="#aula-secao-149"');
});

test("adjacent illustrations retain their captions and share exactly one divider", () => {
  const { teoria } = lessonViews(
    outline([
      illustration,
      { type: "source", text: "Micrografias", url: "https://example.org/elodea" },
      illustration,
      { type: "divider" },
      illustration,
    ]),
  );
  const body = renderToStaticMarkup(<LessonBody parts={teoria} assets={[]} />);

  expect(body.match(/<figure>/g)).toHaveLength(3);
  expect(body.match(/<\/figure><hr\/><figure>/g)).toHaveLength(2);
  expect(body.match(/<hr\/>/g)).toHaveLength(2);
  expect(body).toContain('href="https://example.org/elodea"');
});

test("o marcador de referência legado e sua revisão vazia conservam a fonte e o exercício", () => {
  for (const text of ["1", ""]) {
    const note = "Aumentos e descontos sucessivos";
    const views = lessonViews(
      outline([
        { type: "heading", level: 2, text: "Quanto muda o poder de compra?" },
        { type: "paragraph", role: "body", text: "Uma mesada sobe para R$ 242." },
        { type: "heading", level: 3, text, id: "aula-secao-134" },
        { type: "paragraph", role: "note", text: note },
        { type: "source", text: note, url: "https://exemplo.org/a" },
        { type: "source", text: "Outra fonte", url: "https://exemplo.org/b" },
        { type: "heading", level: 2, text: "Outra leitura" },
        { type: "heading", level: 3, text, id: "aula-secao-157" },
        { type: "paragraph", role: "note", text: note },
        { type: "source", text: note, url: "https://exemplo.org/a" },
        { type: "paragraph", role: "question", text: "Qual dos reajustes foi maior?" },
        { type: "callout", title: "Resposta", tone: "success", text: "O segundo." },
        { type: "heading", level: 2, text: "Exercício · Compare preços" },
        { type: "paragraph", role: "question", text: "Qual ingresso custa mais?" },
      ]),
    );
    const html = renderToStaticMarkup(<LessonBody parts={views.teoria} assets={[]} />);
    const toc = renderToStaticMarkup(<Contents parts={views.teoria} />);

    expect(html).toContain('id="aula-secao-134"');
    expect(html).toContain('href="https://exemplo.org/b"');
    expect(html).not.toContain("<span>1</span>");
    expect(toc).not.toContain('href="#aula-secao-134"');
    expect(views.teoria.some((part) => part.id === "aula-secao-134")).toBe(false);
    expect(views.exercicios).toContainEqual(
      expect.objectContaining({
        id: "aula-secao-157",
        answerKey: "aula-secao-157-pratica",
      }),
    );
    expect(
      views.rapida.some((part) => part.kind === "chapter" && part.title === "1"),
    ).toBe(false);
  }
});

test("numeração sem o par nota e fonte, inclusive de um diagrama, continua pedagógica", () => {
  const { teoria } = lessonViews(
    outline([
      { type: "heading", level: 2, text: "1", id: "primeira-medida" },
      { type: "paragraph", role: "note", text: "Repare na escala." },
      { type: "source", text: "Imagens", url: "https://exemplo.org/i" },
      illustration,
      { type: "heading", level: 3, text: "2", id: "aula-secao-12" },
      illustration,
    ]),
  );
  const html = renderToStaticMarkup(<Contents parts={teoria} />);
  expect(html).toContain('href="#primeira-medida"');
  expect(html).toContain('href="#aula-secao-12"');
});
