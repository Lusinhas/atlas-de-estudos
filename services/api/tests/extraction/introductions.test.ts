import { expect, test } from "bun:test";
import { applyIntroduction } from "../../src/archive/introductions";
import { planIntroduction } from "../../src/preparation/introductions";

const section = { type: "heading", level: 2, text: "Como ler a órbita?" };
const title = { type: "heading", level: 4, text: "Onde começa o ciclo?" };
const first = { type: "paragraph", text: "Comece pela marca inicial." };
const next = { type: "paragraph", text: "Marque a primeira volta.\n\nCompare." };
const last = { type: "paragraph", text: "Conte a segunda volta." };
const exercise = { type: "heading", level: 4, text: "Exemplo resolvido" };
const source = {
  openingHeading: section.text,
  paragraphHeadings: [title.text, null],
  paragraphs: [first.text, next.text, last.text],
};

test("ordena a abertura e os tópicos e mantém os fragmentos antigos", async () => {
  const blocks = [section, title, first, next, last, exercise];
  const plan = await planIntroduction(source, blocks);
  const result = await applyIntroduction(blocks, plan);

  expect(result.content).toEqual([
    section,
    first,
    { ...title, id: "aula-secao-2" },
    next,
    last,
    exercise,
  ]);
  expect(result.introduction).toEqual({ start: 0, end: 5, breaks: [4] });
  expect(await applyIntroduction(result.content, plan)).toEqual(result);
});

test("recupera o título ausente e preserva as âncoras seguintes", async () => {
  const blocks = [{ ...title, id: "inicio-do-ciclo" }, first, next, last, exercise];
  const plan = await planIntroduction(source, blocks);
  const result = await applyIntroduction(blocks, plan);

  expect(result.content).toEqual([
    { ...section, id: "aula-abertura" },
    first,
    blocks[0],
    next,
    last,
    { ...exercise, id: "aula-secao-5" },
  ]);
});

test("preserva edições dentro e depois da introdução", async () => {
  const blocks = [section, title, first, next, last, exercise];
  const plan = await planIntroduction(source, blocks);
  const changed = [section, title, { ...first, text: "Nova abertura." }, next, last];
  const appendix = { type: "paragraph", text: "Comentário da equipe." };

  expect(await applyIntroduction(changed, plan)).toEqual({ content: changed });
  expect(await planIntroduction(source, changed)).toBeUndefined();

  const restored = await applyIntroduction([...blocks, appendix], plan);
  expect(restored.content).toContain(appendix);
});

test("reconhece a sequência editorial já corrigida na importação", async () => {
  const blocks = [section, first, title, next, last];
  const plan = await planIntroduction(source, blocks);
  const result = await applyIntroduction(blocks, plan);

  expect(result.content).toEqual([
    section,
    first,
    { ...title, id: "aula-secao-2" },
    next,
    last,
  ]);
  expect(result.introduction?.breaks).toEqual([4]);
});
