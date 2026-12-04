import { expect, test } from "bun:test";

import { Curriculum } from "../../src/pages/learn/curriculum";
import { suggestions } from "../../src/shell/search/catalog/results";
import { catalog } from "../finder";
import { renderRoute } from "../render/route";
import { outline } from "./index";

test("the course keeps its actual stage, practice link and supplemental reading", async () => {
  const path = "/aulas/fisica";
  const component = () => <Curriculum {...outline} />;
  const html = await renderRoute({ path, Component: component }, path);

  expect(html).toContain("Etapa 1");
  expect(html).toContain('href="/treinos/treino-de-fisica?etapa=movimento"');
  expect(html.match(/href="\/aulas\/fisica\/tempo"/g)).toHaveLength(1);
  expect(html.match(/href="\/aulas\/fisica\/revisao"/g)).toHaveLength(1);
  expect(html).toContain("Aulas complementares por unidade");
  expect(html).toContain("Velocidade e distância. 1 aula base");
  expect(html).not.toContain('<span class="readingKind">Aula base</span>');
  expect(html).toMatch(
    /class="readingTime"><svg[^>]+aria-hidden="true"[\s\S]+?<\/svg>8 min/,
  );
  expect(html.match(/<a class="courseReading"[^>]*data-press-group=/g)).toHaveLength(2);
  expect(html).not.toMatch(/<a class="courseReading"[^>]*data-relief=/);
  expect(html.match(/class="readCue" data-relief=/g)).toHaveLength(2);
  expect(html).toMatch(/aria-label="Etapa 1\.[^"]+"><span class="unitMark"/);
  expect(html.match(/class="unitMark" aria-hidden="true"/g)).toHaveLength(2);
  expect(html).not.toContain('class="stageNumber"');
  expect(html).toContain('<span class="readingIndex" aria-hidden="true">1</span>');
});

test("strategies are separately identified and use their training address", () => {
  const [lesson] = catalog.lessons;

  if (!lesson) {
    throw new Error("Missing reading fixture");
  }

  const strategies = [{ ...lesson, courseSlug: "estrategias-de-prova" }];
  const result = suggestions({ ...catalog, strategies });

  expect(result).toContainEqual(
    expect.objectContaining({
      category: "Estratégia de prova",
      href: "/treinos/estrategias/escala-dos-mapas",
    }),
  );
});

test("linked stages open on entry and keep the sequence and units distinct", async () => {
  const first = outline.stages[0];
  const reading = first?.lessons[0];

  if (!first || !reading) {
    throw new Error("Missing stage fixture");
  }

  const second = {
    ...first,
    id: "second",
    slug: "energia",
    title: "Energia",
    position: 1,
    description: `Etapa até ${reading.title}.`,
  };
  const course = { ...outline, stages: [first, second] };
  const component = () => <Curriculum {...course} />;
  const path = "/aulas/fisica";
  const html = await renderRoute(
    { path, Component: component },
    `${path}?etapa=energia`,
  );

  expect(html).toMatch(/<details class="courseStage" id="etapa-energia" open=""/);
  expect(html).toContain("Percorra a sequência.");
  expect(html).not.toContain("Etapa até Tempo e movimento");
  expect(html).toMatch(/<ol class="courseReadings" aria-label="Aulas da sequência">/);
  expect(html).toMatch(/<ul class="courseReadings" aria-label="Aulas da unidade">/);
  expect(html).toContain('href="/treinos/treino-de-fisica?etapa=energia"');
  expect(html.match(/<summary [^>]*data-press-group=/g)).toHaveLength(3);
  expect(html).not.toMatch(/<summary [^>]*data-relief=/);
});
