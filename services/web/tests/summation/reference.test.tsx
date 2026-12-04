import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AnswerKey } from "../../src/pages/practice/answer";
import { GradeReport } from "../../src/pages/practice/evaluation";
import { grade, guideFor } from "../../src/pages/practice/grading";
import { codes, question } from "./index";

const item: typeof question = {
  ...question,
  answer: "12 (04 + 08).",
  metadata: { ...question.metadata, correctAssertionCodes: ["04", "08"] },
};

test("o gabarito do somatório usa a soma e os códigos da banca", () => {
  const html = renderToStaticMarkup(<AnswerKey item={item} />);
  expect(html).toContain('class="answerKey choiceKey"');
  expect(html).not.toContain("Soma ");
  expect(html).toContain("04 + 08 =");
  expect(html.match(/<b class="keyLetter">12<\/b>/gu)).toHaveLength(1);
  expect(html).not.toContain("Alternativa");
});

test("o resultado incorreto difere da referência, que só repete o cálculo uma vez", () => {
  const html = renderToStaticMarkup(
    <GradeReport
      verdict={grade(guideFor(item, "12"), "04")}
      codes={codes}
      reveal={false}
    />,
  );
  expect(html).toContain('data-outcome="incorrect"');
  expect(html).toContain("Você marcou 04.");
  expect(html).toContain('class="gradeCopy"');
  expect(html).toContain('class="gradeKey"');
  expect(html).not.toContain("answerKey choiceKey");
  expect(html).not.toContain("Sua soma foi");
  expect(html).toContain("Gabarito");
  expect(html.match(/04 \+ 08/gu)).toHaveLength(1);
  expect(html).not.toContain("Soma correta");
});

test("os formatos sem referência automática continuam distinguíveis", () => {
  const render = (change: Partial<typeof item>) =>
    renderToStaticMarkup(<AnswerKey item={{ ...item, ...change }} />);
  expect(render({ statement: [], metadata: {}, answer: "12" })).toContain("writtenKey");
  expect(render({ metadata: { ...item.metadata, annulled: true } })).toContain(
    "Questão anulada",
  );
  expect(render({ metadata: { ...item.metadata, keyDisputed: true } })).toContain(
    "Gabarito contestado",
  );
  expect(render({ answer: "" })).toBe("");
});

test("o somatório só muda o conteúdo do cartão de resultado das objetivas", () => {
  const render = (guide: ReturnType<typeof guideFor>, value: string) =>
    renderToStaticMarkup(
      <GradeReport verdict={grade(guide, value)} codes={codes} reveal={false} />,
    );
  const correct = render(guideFor(item, "12"), "12");
  expect(correct).toContain("Você acertou!");
  expect(correct).toContain('class="gradeSymbol"');
  expect(correct).toContain('class="gradeKey"');
  expect(correct).not.toContain("sumComparison");

  for (const condition of ["annulled", "unavailable", "disputed"] as const) {
    const html = render({ condition, sum: "12", letters: [] }, "04");
    expect(html).toContain('data-outcome="recorded"');
    expect(html).not.toContain("Resposta incorreta");
    expect(html.includes("04 + 08 =")).toBe(condition === "disputed");
  }
});
