import { expect, test } from "bun:test";

import Exam from "../../src/pages/practice/exam/screen";
import Prompt from "../../src/pages/writing/prompt/screen";
import { renderRoute } from "../render/route";
import { essayId } from "./index";

const institution = { shortName: "FAMEMA" };
const original = "https://example.org/provas/redacao.pdf";
const record = {
  id: essayId,
  title: "O Brasil ainda é o país do futebol?",
  institution,
};
const cases = [
  {
    component: Prompt,
    collection: "redacoes",
    label: "Abrir proposta original",
    data: { essay: { ...record, slug: "futebol", context: [], sourceUrl: original } },
  },
  {
    component: Exam,
    collection: "provas",
    label: "Abrir prova original",
    data: {
      exam: { ...record, booklet: "Caderno B", sourceUrl: original },
      questions: { items: [], total: 0, page: 1, pageCount: 1 },
    },
  },
];

test("proposals and exams keep staff actions in the masthead and documents in the reading", async () => {
  for (const item of cases) {
    const path = `/${item.collection}/${essayId}`;
    const screen = {
      path: `/${item.collection}/:slug`,
      loader: () => ({ ...item.data, assets: [] }),
      Component: item.component,
    };

    for (const editor of [false, true]) {
      const html = await renderRoute(
        { id: "root", loader: () => ({ editor }), children: [screen] },
        path,
      );
      const [masthead, reading] = html.split('</header><div class="pageBody">');

      expect(masthead?.includes("Editar conteúdo")).toBe(editor);
      const proposal = item.collection === "redacoes";
      const style = "button light compact";

      expect(masthead?.includes(`class="${style}"`)).toBe(editor);
      expect(masthead?.includes(`href="/admin/${item.collection}?id=${essayId}"`)).toBe(
        editor,
      );
      expect(masthead).not.toContain(item.label);
      expect(reading).toContain(item.label);
      expect(reading).toContain(`href="${original}" target="_blank" rel="noreferrer"`);
      expect(reading).not.toContain("Editar conteúdo");

      if (proposal) {
        const draft = reading?.match(/<a [^>]*href="[^"]*#rascunho"[^>]*>/)?.[0];

        expect(draft).toContain(`class="${style}"`);
        expect(draft).not.toContain("data-relief");
      }
    }
  }
});
