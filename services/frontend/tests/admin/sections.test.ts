import { expect, test } from "bun:test";
import { asMap, changed, visibility } from "~/features/editor/visibility/model";

const all = [
  { key: "lessons", visible: true },
  { key: "questions", visible: false },
  { key: "exams", visible: true },
  { key: "simulations", visible: true },
  { key: "writing", visible: true },
  { key: "training", visible: true },
] as const;

test("a gravação das seções envia somente as chaves alteradas", () => {
  const saved = asMap([...all]);
  const draft = { ...saved, questions: true, writing: false };

  expect(saved.questions).toBe(false);
  expect(changed(saved, saved)).toEqual({});
  expect(changed(saved, draft)).toEqual({ questions: true, writing: false });
});

test("a leitura das seções ignora chaves desconhecidas e valores inválidos", async () => {
  const sections = await visibility(async (path) => {
    expect(path).toBe("/api/admin/sections");

    return Response.json({
      sections: [
        ...all,
        { key: "notebook", visible: false },
        { key: "lessons", visible: "sim" },
      ],
    });
  });

  expect(sections).toEqual([...all]);
});
