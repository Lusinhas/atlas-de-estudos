import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SolutionSource } from "../../src/pages/practice/answer/source";
import { solution } from "./index";

test("short credits and numbered booklets use the original document link", () => {
  for (const [provider, page, label] of [
    ["Métria", null, "Métria"],
    ["Fuvest · caderno V1", 2, "Fuvest · caderno V1 · p. 2"],
  ] as const) {
    const entry = { ...solution, sourceProvider: provider, sourcePage: page };
    const html = renderToStaticMarkup(<SolutionSource solution={entry} />);

    expect(html).toContain("Fonte da resolução");
    expect(html).toContain(`<strong>${label}</strong>`);
    expect(html).toContain('href="https://example.org/prova"');
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
  }
});

test("a printed credit without a URL is text", () => {
  const entry = { ...solution, sourceProvider: "Fuvest", sourceUrl: null };
  const html = renderToStaticMarkup(<SolutionSource solution={entry} />);

  expect(html).toContain("<strong>Fuvest · p. 5</strong>");
  expect(html).not.toContain("<a ");
});

test("Atlas authorship does not repeat the header and an outside author keeps credit", () => {
  const own = { ...solution, sourceUrl: null, sourceProvider: null, sourcePage: null };
  const html = renderToStaticMarkup(
    <SolutionSource solution={{ ...own, author: "Atlas de Estudos" }} />,
  );
  const outside = renderToStaticMarkup(
    <SolutionSource solution={{ ...own, author: "Equipe de leitura" }} />,
  );

  expect(html).toBe("");
  expect(outside).toContain("Resolução de Equipe de leitura");
});
