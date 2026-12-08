import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyReceipt, merge, Summary } from "~/features/editor/transfer/receipt";

test("o recibo soma os volumes e lista as categorias provisórias uma vez", () => {
  const first = merge(emptyReceipt, {
    imported: { questions: 2, areas: 1 },
    createdAreas: ["natureza"],
  });
  const receipt = merge(first, {
    imported: { questions: 3 },
    createdAreas: ["natureza", "humanas"],
  });

  expect(receipt).toEqual({
    imported: { questions: 5, areas: 1 },
    createdAreas: ["natureza", "humanas"],
  });
  expect(merge(receipt, {})).toEqual(receipt);
});

test("o recibo nomeia as coleções e leva às categorias criadas", () => {
  const html = renderToStaticMarkup(
    createElement(Summary, {
      receipt: { imported: { questions: 5, essays: 0 }, createdAreas: ["natureza"] },
    }),
  );

  expect(html).toContain("Pacote importado");
  expect(html).toContain("<dt>Questões:</dt><dd>5</dd>");
  expect(html).not.toContain("Propostas de redação");
  expect(html).toContain('href="/admin/categorias/natureza"');
  expect(html).toContain("Dar nome à categoria natureza");
});
