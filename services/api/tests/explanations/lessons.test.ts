import { expect, test } from "bun:test";
import { explained } from "../../src/archive/notes";

const before = "O corpo gastou 6 segundos para percorrer 42 metros.";
const after = "A velocidade é \\(42/6=7\\,\\mathrm{m/s}\\).";
const revisions = new Map([[before, after]]);

test("revisões preservam citações, perguntas, IDs e edições manuais", () => {
  const title = { type: "heading", id: "velocidade", text: before };
  const quotation = { type: "quote", text: before };
  const question = { type: "paragraph", role: "question", text: before };
  const original = { type: "paragraph", role: "body", text: before };
  const edited = { ...original, text: `${before} Use o relógio da sala.` };
  const subitems = { type: "subitems", items: [{ label: "a", blocks: [original] }] };
  const content = [title, quotation, original, question, edited, subitems];
  const revised = { ...original, text: after };

  expect(explained(content, "fisica", revisions)).toEqual([
    title,
    quotation,
    revised,
    question,
    edited,
    { type: "subitems", items: [{ label: "a", blocks: [revised] }] },
  ]);
  expect(original.text).toBe(before);
});
