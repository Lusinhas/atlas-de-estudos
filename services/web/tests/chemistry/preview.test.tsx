import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Inline } from "../../src/ui/material";
import { previewText } from "../../src/ui/material/preview/excerpt.ts";
import { statement } from "./index";

test("a chemistry preview preserves the first sentence, subscripts and units", () => {
  const input = `${statement} Esse composto sofre decomposição.`;
  const excerpt = previewText(input);
  const html = renderToStaticMarkup(<Inline text={excerpt} />);

  expect(excerpt).toBe(statement);
  expect(html).toContain("NH<sub>2</sub>COONH<sub>4</sub>");
  expect(html).toContain("<math");
  expect(html).toContain("de ureia.");
});

test("an incomplete formula at the query boundary is omitted as a unit", () => {
  const input = "Considere o equilíbrio \\[\\mathrm{NH_2COONH_4\\rightleftharp";
  const excerpt = previewText(input);

  expect(excerpt).toBe("Considere o equilíbrio…");
  expect(previewText("\\mathrm{NH_2COONH_4")).toBe("");
});

test("a long paragraph ends on a whole word and a display formula stays intact", () => {
  const input = "características ".repeat(23);
  const math = "\\[x^2 + y^2 = 1\\]";

  expect(previewText(input)).toEndWith("características…");
  expect(previewText(math)).toBe("\\(x^2 + y^2 = 1\\)");
  expect(previewText(`Compare ${math}. Justifique.`)).toBe(
    "Compare \\(x^2 + y^2 = 1\\).",
  );
});
