import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SumChoices, summation } from "../../src/pages/practice/summation";
import { question } from "./index";

test("renderiza cinco proposições, o valor atual e a resposta legada sem revelar o gabarito", () => {
  const sum = summation(question);

  if (!sum) {
    throw new Error("A questão precisa ser de somatória.");
  }

  const html = renderToStaticMarkup(
    <SumChoices
      sum={sum}
      assets={[]}
      value="04"
      change={() => {}}
      busy={false}
      writing="Minha justificativa anterior."
    />,
  );
  expect(html.match(/type="checkbox"/gu)).toHaveLength(5);
  expect(html.match(/ checked=""/gu)).toHaveLength(1);
  expect(html).toContain("Selecione as proposições corretas");
  expect(html).toContain(">04</strong></output>");
  expect(html).not.toContain("data-edited");
  expect(html).toContain("Minha justificativa anterior.");
  expect(html).not.toContain("textarea");
  expect(html).not.toContain("Soma correta");
  expect(html).not.toContain("01 + 02");
});

test("as parcelas acompanham o total e cada tecla mantém seu rótulo nativo", () => {
  const sum = summation(question);

  if (!sum) {
    throw new Error("A questão precisa ser de somatória.");
  }

  const html = renderToStaticMarkup(
    <SumChoices sum={sum} assets={[]} value="05" change={() => {}} busy writing="" />,
  );
  expect(html.match(/class="sumSheet"/gu)).toHaveLength(1);
  expect(html.match(/ checked=""/gu)).toHaveLength(2);
  expect(html.replace(/<[^>]*>/gu, "")).toContain("01 + 04 = 05");
  expect(html).toContain(">05</strong></output>");
  expect(html).toMatch(/<fieldset[^>]*disabled/u);

  for (const code of sum.codes) {
    const id = html.match(new RegExp(`type="checkbox" id="([^"]+-${code})"`, "u"))?.[1];

    expect(id).toBeDefined();
    expect(html).toContain(`for="${id}"`);
    expect(html).toContain(`aria-labelledby="${id}-code ${id}-text"`);
    expect(html).toContain(`id="${id}-text"`);
  }
});

test("o rodapé sem marcações expõe um único resultado estável e identifica o zero", () => {
  const sum = summation(question);

  if (!sum) {
    throw new Error("A questão precisa ser de somatória.");
  }

  const html = renderToStaticMarkup(
    <SumChoices
      sum={sum}
      assets={[]}
      value=""
      change={() => {}}
      busy={false}
      writing=""
    />,
  );
  expect(html.match(/<output\b/gu)).toHaveLength(1);
  expect(html).toContain("Sua seleção");
  expect(html).not.toContain("∑");
  expect(html).toContain(">0</strong></output>");
  expect(html).not.toContain("data-edited");
  expect(html).not.toContain(" + ");
});
