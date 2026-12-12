import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gradeOf, markingOf, Option, OptionSet } from "~/ui/question";

function option(props: Partial<Parameters<typeof Option>[0]> = {}) {
  return renderToStaticMarkup(
    createElement(
      OptionSet,
      {},
      createElement(
        Option,
        { letter: "B", name: "q", checked: false, choose: () => {}, ...props },
        "Texto",
      ),
    ),
  );
}

test("the answer key wins over the chosen letter", () => {
  const marking = { keys: ["b"], chosen: "A", correct: false };

  expect(gradeOf("B", marking)).toBe("true");
  expect(gradeOf("A", marking)).toBe("false");
  expect(gradeOf("C", marking)).toBeUndefined();
});

test("a correct choice is marked even when the key is hidden", () => {
  expect(gradeOf("A", { chosen: "A", correct: true })).toBe("true");
  expect(gradeOf("A", { chosen: "A" })).toBeUndefined();
});

test("a study result becomes the same marking", () => {
  const marking = markingOf("B", { id: "1", correct: false, answer: "A" });

  expect(gradeOf("A", marking)).toBe("true");
  expect(gradeOf("B", marking)).toBe("false");
  expect(markingOf("B")).toEqual({});
});

test("one option markup serves radios and the proposition sum", () => {
  const radio = option({ grade: "false" });
  const sum = option({ letter: "04", kind: "checkbox", checked: true });

  expect(radio).toContain(
    '<fieldset class="question-options"><legend class="question-legend">' +
      "Escolha uma alternativa</legend>",
  );
  expect(radio).toContain('type="radio" name="q"');
  expect(radio).toContain('class="question-pen" data-kind="wrong"');
  expect(radio).not.toContain("Gabarito");
  expect(sum).toContain('type="checkbox" checked="" value="04"');
  expect(sum).not.toContain('name="q"');
});

test("the graded key shows the Gabarito label", () => {
  const html = option({ grade: "true" });

  expect(html).toContain('<label class="question-option" data-grade="true">');
  expect(html).toContain("<span>Gabarito</span>");
});

test("the option set names multiple answers with its own visible legend", () => {
  const html = renderToStaticMarkup(
    createElement(OptionSet, { legend: "Escolha as proposições corretas" }),
  );

  expect(html).toBe(
    '<fieldset class="question-options"><legend class="question-legend">' +
      "Escolha as proposições corretas</legend></fieldset>",
  );
});
