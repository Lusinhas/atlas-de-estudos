import { expect, test } from "bun:test";
import { search } from "~/features/search/query/model";

test("retains per-kind destinations for identically titled results", async () => {
  const data = {
    lessons: [{ id: "l", title: "Fusão", courseSlug: "fisica", urlSlug: "fusao" }],
    questions: [{ id: "q", statementPreview: "Fusão" }],
    essays: [{ id: "e", title: "Fusão" }],
  };
  const results = await search(
    "fusão",
    async (path) => {
      expect(new URL(path, "https://atlas.test").searchParams.get("search")).toBe(
        "fusão",
      );

      return Response.json(data);
    },
    3,
  );

  expect(results.map((item) => item.href)).toEqual([
    "/aulas/fisica/fusao",
    "/questoes/q",
    "/redacoes/e",
  ]);
});
