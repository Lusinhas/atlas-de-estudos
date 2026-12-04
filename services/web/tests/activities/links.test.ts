import { expect, test } from "bun:test";

import { reviewTarget } from "../../src/pages/learn/reader/review/links";
import { outline } from "../../src/pages/learn/reader/structure";

test("a recovered prerequisite points to its published chapter", () => {
  const label = "Pessoa gramatical e sujeito que se recupera pelo verbo";
  const anchor = "base-pessoa-gramatical-e-sujeito-que-se-recupera-pelo-verbo";
  const path = "/aulas/lingua-portuguesa/o-mesmo-fato-em-noticia-cronica-e-campanha";
  const heading = { type: "heading", level: 3, text: label } as const;

  expect(reviewTarget(label)).toEqual({ anchor, href: `${path}#${anchor}` });
  expect(outline([heading])[0]).toMatchObject({ anchor });
  expect(outline([{ ...heading, id: anchor }])[0]).not.toHaveProperty("anchor");
  expect(reviewTarget("Uma retomada sem destino publicado")).toBeUndefined();
});
