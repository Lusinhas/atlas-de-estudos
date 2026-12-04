import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { division } from "../../src/pages/learn/study/math/division/pattern";
import { Step } from "../../src/pages/learn/study/math/division/steps";
import {
  Coefficients,
  OperationFlow,
} from "../../src/pages/learn/study/math/worksheet";
import { matrix } from "./index";

test("cada seta liga o resultado anterior ao produto e à soma desta coluna", () => {
  const model = division(matrix);

  if (!model) {
    throw new Error("A matriz do exemplo precisa descrever uma divisão válida.");
  }

  const html = renderToStaticMarkup(<OperationFlow model={model} at={2} />);
  expect(html).toContain('aria-label="1 vezes 2 dá 2. Somando −8, obtemos −6."');
  expect(html.match(/class="divisionConnector"/gu)).toHaveLength(2);
  expect(html).toContain("+ (−8)");
});

test("o último percurso aceita raiz negativa e resto diferente de zero", () => {
  const model = division(
    String.raw`\begin{array}{r|rr|r}&1&0&1\\-2&&-2&4\\\hline&1&-2&5\end{array}`,
  );

  if (!model) {
    throw new Error("Faltam os dados da divisão por x + 2.");
  }

  const html = renderToStaticMarkup(<OperationFlow model={model} at={2} />);
  expect(html).toContain('aria-label="−2 vezes −2 dá 4. Somando 1, obtemos 5."');
  expect(html).toContain("× (−2)");
  expect(html).toContain(">Resto</small>");
});

test("o termo preserva a potência e o passo explicita coeficientes zero e unitários", () => {
  const model = division(
    String.raw`\begin{array}{r|rrr|r}&1&0&-1&1\\1&&1&1&0\\\hline&1&1&0&1\end{array}`,
  );

  if (!model) {
    throw new Error("Faltam os termos de x³ − x + 1.");
  }

  const terms = renderToStaticMarkup(
    <Coefficients model={model} at={0} select={() => {}} target="passo" />,
  );
  expect(terms).toContain("<i>x</i><sup>3</sup>");
  expect(terms).toContain("+0<i>x</i><sup>2</sup>");
  expect(terms).toContain("−<i>x</i>");
  expect(terms).toContain("+1</button>");

  for (const [at, coefficient] of model.coefficients.entries()) {
    const html = renderToStaticMarkup(<Step model={model} at={at} />);
    const value = String(coefficient).replace("-", "−");
    expect(html).toContain(
      at ? `coeficiente ${value}` : `primeiro coeficiente, ${value}`,
    );
  }
});
