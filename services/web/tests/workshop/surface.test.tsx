import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { LessonBody } from "../../src/pages/learn/reader";
import { PracticeBook } from "../../src/pages/learn/reader/practice";
import type { Chapter } from "../../src/pages/learn/reader/structure";
import { presentExercises } from "../../src/pages/learn/reader/workshop";
import { Definition } from "../../src/ui/material/definition";

const book = { id: "leitura", title: "As vozes", href: "/aulas/portugues/as-vozes" };
const prompt: Chapter = {
  id: "aviso",
  kind: "chapter",
  title: "Pratique",
  style: "exercise",
  level: 2,
  theoryAnchor: "exemplo",
  contextMode: "exemplos",
  solutionFrom: 1,
  blocks: [
    { type: "paragraph", role: "question", text: "Quem faz o aviso?" },
    { type: "paragraph", role: "body", text: "A narradora faz o aviso." },
  ],
};

function screen(parts: Chapter[]) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <PracticeBook.Provider value={book}>
        <LessonBody parts={parts} assets={[]} />
      </PracticeBook.Provider>
    </MemoryRouter>,
  );
}

test("a nova apresentação conserva a chave da resposta, a referência e a âncora do cartão", () => {
  const original = screen([prompt]);
  const parts = presentExercises([prompt], {
    aviso: { from: "Pratique", title: "A voz do aviso" },
  });
  const current = screen(
    parts.filter((part): part is Chapter => part.kind === "chapter"),
  );
  const id = /id="(exercise-[a-z0-9]+)"/u;
  expect(current.match(id)?.[1]).toBeTruthy();
  expect(current.match(id)?.[1]).toBe(original.match(id)?.[1]);
  expect(current).toContain('id="aviso"');
  expect(current).toContain("A voz do aviso");
  const kind = current.match(/aria-describedby="([^"]+)"/u)?.[1];
  expect(kind).toBeTruthy();
  const category = current
    .split(`id="${kind}" class="exampleKind">`)[1]
    ?.split("</small>")[0];
  expect(category).toContain('width="14"');
  expect(category).toEndWith("Prática");
  expect(current.match(/A voz do aviso<\/span>/gu)).toHaveLength(1);
  expect(current).toContain('href="/aulas/portugues/as-vozes?modo=exemplos#exemplo"');
  expect(current).toContain("exerciseDisclosure");
  expect(current.indexOf("Sua resposta")).toBeLessThan(
    current.indexOf("Conferir o raciocínio"),
  );
});

test("termo e definição são associados semanticamente e conservam a âncora", () => {
  const html = renderToStaticMarkup(
    <Definition id="sujeito" term="sujeito" definition="Quem pratica a ação." />,
  );
  expect(html).toContain('<dl class="lessonDefinition">');
  expect(html).toContain('<dt id="sujeito">');
  expect(html).toContain("<dd>Quem pratica a ação.</dd>");
});
