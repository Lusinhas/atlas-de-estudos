import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Material } from "../../src/ui/material";

test("os marcadores romanos recebem um só ponto exclusivamente nos subitens", () => {
  const items = ["I.", "II", "III)"].map((label) => ({
    label,
    blocks: [
      { type: "paragraph" as const, role: "body" as const, text: "Compare I e II." },
    ],
  }));
  const html = renderToStaticMarkup(
    <Material blocks={[{ type: "subitems", items }]} />,
  );

  expect(html.match(/<dt>[IV]+\.<\/dt>/gu)).toEqual([
    "<dt>I.</dt>",
    "<dt>II.</dt>",
    "<dt>III.</dt>",
  ]);
  expect(html).toContain("Compare I e II.");
});
