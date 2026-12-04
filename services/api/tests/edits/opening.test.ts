import { expect, test } from "bun:test";
import { newOpening } from "../../src/admin/transfer/edits/changes/opening";
import { textChange } from "../../src/admin/transfer/edits/changes/text";
import { applyIntroduction, signature } from "../../src/archive/introductions";

const heading = { type: "heading", level: 2, text: "Abertura" };
const paragraph = { type: "paragraph", role: "body", text: "Um percurso." };
const before = [heading, paragraph];
const after = [heading, { ...paragraph, text: "Duas rotas de ônibus." }];
const hash = await signature(before);
const stored = JSON.stringify({ start: 0, order: [0, 1], before: hash, after: hash });
const edit = { sourceKey: "cidade", before: "", content: after, search: "" };

test("conserva a abertura revisada e rejeita remoção de tópico", async () => {
  const introduction = { start: 0, end: 2 };
  const layout = await newOpening({ ...edit, introduction }, before, stored);
  expect(layout?.revised).toBe(true);
  expect((await applyIntroduction(after, layout)).introduction).toEqual(introduction);
  await expect(newOpening(edit, before, stored)).rejects.toThrow("limites");
  await expect(
    newOpening({ ...edit, content: [heading], introduction }, before, stored),
  ).rejects.toThrow("introdução");
});

test("preserva caracteres UTF-8 que compartilham o primeiro byte", () => {
  expect(textChange("📍 rota antiga", "📌 rota antiga")).toEqual([0, "📌", 12]);
  expect(textChange("Visão", "Visões")).toEqual([3, "ões", 0]);
  expect(textChange("", "Órbita")).toEqual([0, "Órbita", 0]);
});
