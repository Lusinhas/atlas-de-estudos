import { expect, test } from "bun:test";

import keywords from "../../resources/keywords.json";
import { publicNotes } from "../../src/archive/notes";
import { afterNote } from "../../src/archive/notes/offsets";

const key = "ampliacao--toulmin-garantia-e-limites";
const note = { type: "paragraph", role: "note", text: keywords[key] };

test("Retira somente os pares de chave e termos do índice original", () => {
  for (const [sourceKey, text] of Object.entries(keywords)) {
    const revised = { ...note, text: `${text}.` };
    const body = { ...note, text, role: "body" };
    const activity = { ...note, text, activity: "example" };
    const content = [revised, body, activity, { ...note, text }];

    expect(publicNotes(sourceKey, { content, study: null }).content).toEqual([
      revised,
      body,
      activity,
    ]);
    expect(content).toHaveLength(4);
  }

  const untouched = { content: [note], study: null };

  expect(publicNotes("outra-aula", untouched)).toBe(untouched);
  expect(publicNotes(null, untouched)).toBe(untouched);
});

test("Preserva fragmentos posteriores, mesmo com identificador reservado", () => {
  const heading = { type: "heading", level: 2, text: "Leitura" };
  const assigned = { ...heading, id: "aula-secao-2" };
  const reading = { content: [note, heading, assigned], study: null };

  expect(publicNotes(key, reading).content).toEqual([
    { ...heading, id: "aula-secao-2-leitura" },
    assigned,
  ]);
});

test("Mantém as fronteiras e os tópicos da introdução após omitir um bloco", () => {
  const range = { start: 2, end: 8, breaks: [4, 6] };

  expect(afterNote(range, 8)).toBe(range);
  expect(afterNote(range, 1)).toEqual({ start: 1, end: 7, breaks: [3, 5] });
  expect(afterNote(range, 4)).toEqual({ start: 2, end: 7, breaks: [5] });
  expect(afterNote({ start: 2, end: 3 }, 2)).toBeUndefined();
});
