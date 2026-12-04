import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Formula } from "../../src/ui/material/content/formula";
import { productDots } from "../../src/ui/material/math/products";
import { factors } from ".";

test("as reticências são baixas no produto; a operação e a fonte ficam intactas", () => {
  const html = renderToStaticMarkup(<Formula tex={factors} display={false} />);

  expect(productDots(factors)).toBe(true);
  expect(html.match(/<mo>…<\/mo>/gu)).toHaveLength(2);
  expect(html.match(/<mo>⋅<\/mo>/gu)).toHaveLength(3);
  expect(html).toContain(`encoding="application/x-tex">${factors}</annotation>`);
});

test("expressões que não são produtos de fatores explícitos mantêm a notação", () => {
  for (const tex of [
    String.raw`a\cdot b`,
    String.raw`a_1,a_2,\cdots,a_n`,
    String.raw`a+b+\cdots+n`,
    String.raw`\begin{matrix}a\cdot b&\cdots\end{matrix}`,
    String.raw`\text{a}\cdots b`,
  ]) {
    expect(productDots(tex)).toBe(false);
  }
});
