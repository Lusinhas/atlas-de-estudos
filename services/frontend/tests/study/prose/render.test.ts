import { expect, test } from "bun:test";
import { partition } from "~/features/lesson/content/chapters";
import { sectionMinutes, theoryEntries } from "~/features/lesson/contents/theory";
import type { Block } from "~/features/lesson/publication";
import { hydrate, reading, serve } from "./support";

const heading = (level: number, text: string, id?: string) => ({
  type: "heading",
  level,
  text,
  id,
});
const text = (value: string, role?: string) => ({
  type: "paragraph",
  text: value,
  role,
});

const content: Block[] = [
  text("A razão compara duas grandezas."),
  { type: "list", items: ["Numerador", "Denominador"] },
  heading(2, "Escalas", "escalas"),
  text("Uma escala relaciona o desenho ao real."),
  { type: "formula", tex: "e = d / D" },
  text("Compare as medidas da tabela."),
  { type: "table", caption: "Medidas", rows: [["Planta", "1 cm"]] },
  text("Confira a fonte.", "note"),
  { type: "source", text: "Confira a fonte.", url: "https://atlas.test/fonte" },
  heading(3, "Como escolher o método"),
  heading(4, "Meça", "meca"),
  text("Meça o desenho com a régua."),
  heading(2, "Qual medida vale mais?", "medida"),
  text("Leia as duas medidas.", "lead"),
  text("A maior razão indica a maior escala."),
  { type: "paragraph", text: "Quanto vale a escala?", role: "question" },
];

test("o navegador reproduz a leitura do servidor sem receber o texto estático", () => {
  const data = reading(content);
  const served = serve(data);

  expect(served.html).toContain('data-prose="0"');
  expect(served.state).not.toContain("A razão compara duas grandezas.");
  expect(served.state).not.toContain("Meça o desenho com a régua.");
  expect(hydrate(served.html, served.stripped)).toBe(served.html);
});

test("os blocos que o leitor compara continuam com o texto", () => {
  const { state } = serve(reading(content));

  expect(state).toContain("Confira a fonte.");
  expect(state).toContain("Leia as duas medidas.");
  expect(state).toContain("Quanto vale a escala?");
  expect(state).toContain("Escalas");
});

test("o sumário e os minutos das seções não mudam com o texto estático", () => {
  const data = reading(content);
  const { stripped } = serve(data);
  const theory = (value: typeof data) => partition(value.lesson.content ?? []).theory;

  expect(sectionMinutes(stripped)).toEqual(sectionMinutes(data));
  expect(theoryEntries(theory(stripped), {})).toEqual(theoryEntries(theory(data), {}));
});
