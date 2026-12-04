import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { guidedDivision } from "../../src/pages/learn/study/math/division";
import {
  division,
  polynomial,
} from "../../src/pages/learn/study/math/division/pattern";
import { Material } from "../../src/ui/material";
import { FormulaDisplay } from "../../src/ui/material/content/formula";
import { matrix } from "./index";

test("confere a raiz, os produtos, a soma e o resto antes de ensinar a divisão", () => {
  const model = division(matrix);
  expect(model?.sums).toEqual([2, 1, -6, 0]);
  expect(polynomial([2, 1, -6])).toBe("2x^{2}+x-6");
  expect(division(matrix.replace("&1&-6", "&3&-6"))).toBeUndefined();
  expect(division(matrix.replace("r|rrr|r", "rrrrr"))).toBeUndefined();
  expect(division(matrix.replace("12\\\\2", "12\\\\3"))).toBeUndefined();
  expect(
    division(
      matrix.replace("&12\\\\", "&13\\\\").replace("&0\\end", "&1\\end"),
    )?.sums.at(-1),
  ).toBe(1);
});

test("a tabela nativa fica entre os parágrafos apenas na leitura de aula", () => {
  const body = (
    <Material
      blocks={[
        { type: "paragraph", role: "body", text: `Antes.\\[${matrix}\\]Depois.` },
      ]}
    />
  );
  const markup = renderToStaticMarkup(
    <FormulaDisplay value={guidedDivision}>{body}</FormulaDisplay>,
  );
  expect(markup).toContain("Antes.</p><figure");
  expect(markup).toContain("</figure><p");
  expect(markup).toContain("Raiz <b>2</b>");
  expect(markup).toContain("Termos do dividendo");
  expect(markup).toContain("Próximo passo");
  expect(markup).toContain("Somas obtidas");
  expect(markup).toContain("Primeira soma");
  expect(markup).toContain('aria-label="Coeficiente −3, passo 2 de 4"');
  expect(markup).toContain("Quociente");
  expect(markup).toContain("Resto");
  expect(markup.match(/aria-pressed="/gu)).toHaveLength(4);
  expect(markup).toContain("divisionConnector");
  expect(markup).toContain('class="divisionResult" data-pending="true"');
  expect(renderToStaticMarkup(body)).not.toContain("divisionGuide");
});

test("a pontuação acompanha a fórmula inline e o destaque distingue prosa posterior", () => {
  const markup = renderToStaticMarkup(
    <Material
      blocks={[
        {
          type: "paragraph",
          role: "body",
          text: "Para distinguir \\(2\\) de \\(4\\), observe isto.\\[6=6\\]Depois, confira.\\[7=7\\]",
        },
      ]}
    />,
  );
  expect(markup.match(/class="joinedFormula"/gu)).toHaveLength(1);
  expect(markup).toContain(",</span> observe isto.");
  expect(markup.match(/data-prose-after="true"/gu)).toHaveLength(1);
  expect(markup).toContain('class="formula displayed"><span');
});
