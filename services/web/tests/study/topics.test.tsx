import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";

import { LessonBody, lessonViews, outline } from "../../src/pages/learn/reader";
import { readingViews } from "../../src/pages/learn/study";
import { study } from "./index";

test("published topic prose appears once and existing material keeps its heading anchor", () => {
  const passage = "A régua fica sobre a carta.";
  const concept = {
    title: "Escalas",
    definition: "Relação entre medidas.",
    outline: "Distância · Medida · Rotas",
    sections: [
      { title: "Distância", text: "Compare as distâncias nas duas cartas." },
      { title: "Medida", text: passage },
    ],
  };
  const material = outline([
    { type: "heading", level: 3, text: "Como medir", id: "medidas" },
    { type: "paragraph", role: "body", text: passage },
  ]);

  const views = readingViews(lessonViews(material), { ...study, concept });
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <LessonBody parts={views.teoria} assets={[]} />
    </MemoryRouter>,
  );

  expect(html).toContain("<h3>Distância</h3><p>Compare as distâncias");
  expect(html.split(passage)).toHaveLength(2);
  expect(html).toContain('id="medidas"');
  expect(html).not.toContain("Rotas");
});

test("an outline alone adds no empty panel and split paragraphs stay unique", () => {
  const source = "A escala compara duas medidas. A distância conserva sua unidade.";
  const material = outline([
    { type: "heading", level: 2, text: "Distância", id: "distancia" },
    { type: "paragraph", role: "body", text: source.replace(". ", ".\n\n") },
  ]);
  const concept = {
    title: "Distância",
    definition: "",
    outline: "Distância · Medida",
    sections: [{ title: "Distância", text: source }],
  };
  const views = readingViews(lessonViews(material), { ...study, concept });
  const html = renderToStaticMarkup(<LessonBody parts={views.teoria} assets={[]} />);

  expect(html).not.toContain("O assunto em detalhes");
  expect(html.match(/A escala compara/g)).toHaveLength(1);
  expect(html).toContain('medidas.</p><p class="paragraph body">A distância');
});

test("a comparação reconhece unidades em TeX e preserva valores diferentes", () => {
  const text = "A amostra tem 10 g. Ela permanece homogênea.";
  const formatted = "A amostra tem \\(10\\,\\mathrm{g}\\).\n\nEla permanece homogênea.";
  const material = outline([
    { type: "heading", level: 2, text: "A amostra" },
    { type: "paragraph", role: "body", text: formatted },
  ]);
  const concept = {
    title: "Medidas",
    definition: "",
    outline: "",
    sections: [{ title: "A amostra", text: `${text}\n\nA segunda porção tem 20 g.` }],
  };
  const views = readingViews(
    lessonViews(material),
    { ...study, concept },
    null,
    [],
    "quimica",
  );
  const html = renderToStaticMarkup(<LessonBody parts={views.teoria} assets={[]} />);

  expect(html.match(/Ela permanece homogênea/gu)).toHaveLength(1);
  expect(html).toContain("A segunda porção tem 20 g.");
});
