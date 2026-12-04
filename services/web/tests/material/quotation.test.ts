import { expect, test } from "bun:test";

import { renderBlocks, renderMaterial } from "./index";

test("a citação preserva as linhas e agrupa sua fonte na legenda", () => {
  const text = "Observação A\nObservação B\nObservação C";
  const html = renderMaterial(
    { type: "quote", text },
    { type: "source", text: "Registro de campo" },
    { type: "paragraph", role: "body", text: "Próxima observação." },
  );

  const figure = html.match(/<figure\b[^>]*>([\s\S]*?)<\/figure>/)?.[1];
  expect(figure).toContain(`<blockquote><p data-lines="true">${text}</p></blockquote>`);
  expect(figure).toContain('<figcaption><p class="citation">Registro de campo');
  expect(figure).not.toContain("Próxima observação.");
});

test("a fonte de uma alternativa fica com o trecho correspondente", () => {
  const html = renderMaterial(
    { type: "quote", text: "Ponto A" },
    { type: "source", text: "Carta norte" },
    { type: "quote", text: "Ponto B" },
    { type: "source", text: "Carta sul" },
  );
  const figures = Array.from(html.matchAll(/<figure\b[^>]*>([\s\S]*?)<\/figure>/g));

  expect(figures).toHaveLength(2);
  expect(figures[0]?.[1]).toContain("Carta norte");
  expect(figures[0]?.[1]).not.toContain("Carta sul");
  expect(figures[1]?.[1]).toContain("Carta sul");
});

test("a questão separa o texto de apoio com crédito da pergunta seguinte", () => {
  const blocks = [
    { type: "paragraph", role: "body", text: "Registro do campo.\nSegunda linha." },
    { type: "source", text: "Caderno do observatório" },
    { type: "paragraph", role: "body", text: "Que instrumento foi utilizado?" },
  ] as const;
  const question = renderBlocks([...blocks], true);
  const plain = renderBlocks([...blocks]);

  const figure = question.match(/<figure\b[^>]*>([\s\S]*?)<\/figure>/)?.[1];
  expect(figure).toContain("Registro do campo.\nSegunda linha.");
  expect(figure).toContain("Caderno do observatório");
  expect(figure).not.toContain("Que instrumento foi utilizado?");
  expect(plain).not.toContain("<figure");
});

test("the source footer keeps a split translator credit and leaves the prompt outside", () => {
  const html = renderBlocks(
    [
      { type: "paragraph", role: "body", text: "O meu ensino recebeu tanta força." },
      {
        type: "source",
        text: "ABELARDO, Pedro. [i]Os pensadores[/i]. São Paulo: Abril, 1979, tradução: Ruy Afonso",
      },
      { type: "paragraph", role: "body", text: "da Costa Nunes." },
      { type: "paragraph", role: "body", text: "Abelardo foi um dos iniciadores." },
    ],
    true,
  );

  const [inside, outside] = html.split("</figcaption></figure>");
  expect(inside).toContain("<em>Os pensadores</em>");
  expect(inside).toContain("tradução: Ruy Afonso da Costa Nunes.</p>");
  expect(inside).not.toContain("Abelardo foi um");
  expect(outside).toContain("Abelardo foi um dos iniciadores.");
  expect(outside).not.toContain("da Costa Nunes.");
});

test("successive passages keep their own Idem pages, italic marks and instructions", () => {
  const html = renderBlocks(
    [
      {
        type: "paragraph",
        role: "body",
        text: "Marcela amou-me durante quinze meses.",
      },
      { type: "source", text: "(Machado de Assis, [i]Brás Cubas[/i], p.101.)" },
      {
        type: "paragraph",
        role: "body",
        text: "Então apareceu o Lobo Neves. ([i]Idem[/i], p.138.)",
      },
      { type: "paragraph", role: "body", text: "Virgília deixou-se estar de pé." },
      { type: "paragraph", role: "body", text: "(Idem, p. 76)" },
      {
        type: "paragraph",
        role: "question",
        text: "Explique o último trecho. (Idem, p. 76)",
      },
    ],
    true,
  );
  const excerpts = [...html.matchAll(/<figure class="excerpt">([\s\S]*?)<\/figure>/gu)];

  expect(excerpts).toHaveLength(3);
  expect(excerpts[1]?.[1]).toContain("Então apareceu o Lobo Neves.</p></blockquote>");
  expect(excerpts[1]?.[1]).toContain("<em>Idem</em>, p.138.)</p></figcaption>");
  expect(excerpts[2]?.[1]).toContain(
    "Virgília deixou-se estar de pé.</p></blockquote>",
  );
  expect(excerpts[2]?.[1]).toContain("(Idem, p. 76)</p></figcaption>");
  expect(html.split("</figure>").at(-1)).toContain("Explique o último trecho.");
});
