import { expect, test } from "bun:test";
import type { ContentBlock, LessonStudyDto } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";
import { localStudy, localTables } from "../../src/offline/material/tables";
import { LessonBody, lessonViews, outline } from "../../src/pages/learn/reader";
import { readingViews } from "../../src/pages/learn/study";
import { Equations } from "../../src/pages/learn/study/math/guide/lines";
import { Symbols } from "../../src/pages/learn/study/math/notation";
import { guide } from "../mathematics";

const symbols: [string, string][] = [
  ["R_1,R_2", "resistências em série"],
  [String.raw`\Delta T`, "variação de temperatura"],
  ["|v_y|", "módulo da componente vertical"],
];
const study: LessonStudyDto = {
  examples: [],
  guided: null,
  concept: null,
  unit: null,
  formulaGuide: { ...guide, symbols },
};
const table: ContentBlock = {
  type: "table",
  headers: ["Símbolo", "Significado"],
  rows: symbols,
};

test("o leitor offline reconhece a tabela formatada e conserva o TeX no guia", () => {
  const formatted = localStudy(study, "fisica");
  const blocks = localTables(
    [
      { type: "heading", level: 2, text: "Relação" },
      { type: "paragraph", role: "body", text: guide.idea },
      { type: "formula", display: true, tex: guide.equations[0] ?? "" },
      table,
    ],
    "fisica",
  );
  const views = readingViews(lessonViews(outline(blocks)), formatted);
  const html = renderToStaticMarkup(<LessonBody parts={views.teoria} assets={[]} />);

  expect(formatted?.formulaGuide?.symbols).toEqual(symbols);
  expect(html.match(/resistências em série/gu)).toHaveLength(1);
  expect(html).toContain('encoding="application/x-tex">R_1,R_2<');
  expect(html).not.toContain("katex-error");
  expect(html).not.toContain("<table");
});

test("nomes salvos com notação mista mantêm o texto e a matemática legíveis", () => {
  const saved: [string, string][] = [
    [String.raw`\(R_{1}\),\(R_{2}\)`, "resistores"],
    [String.raw`inicial \(v_0\) e final \(v_f\)`, "velocidades"],
    [String.raw`\left|\frac{a}{b}\right|`, "quociente"],
  ];
  const html = renderToStaticMarkup(<Symbols entries={saved} />);

  expect(html).not.toContain("katex-error");
  expect(html.match(/encoding="application\/x-tex"/gu)).toHaveLength(5);
  expect(html).toContain("inicial ");
  expect(html).toContain(" e final ");
});

test("equações e passos de guias importados aceitam delimitadores antigos", () => {
  if (!guide.example) {
    throw new Error("O guia de teste precisa de um exemplo resolvido.");
  }

  const cached = {
    ...guide,
    equations: [String.raw`\[a=b+c\]`],
    example: { ...guide.example, steps: [String.raw`\(a=3+2\)`, "a=5"] },
  };
  const formatted = localStudy({ ...study, formulaGuide: cached }, "matematica");
  const equations = formatted?.formulaGuide?.equations ?? [];
  const steps = formatted?.formulaGuide?.example?.steps ?? [];
  const html = renderToStaticMarkup(
    <Equations equations={[...equations, ...steps]} notes={[]} />,
  );

  expect(equations).toEqual(["a=b+c"]);
  expect(steps).toEqual(["a=3+2", "a=5"]);
  expect(html.match(/encoding="application\/x-tex"/gu)).toHaveLength(3);
  expect(html).not.toContain("katex-error");
});
