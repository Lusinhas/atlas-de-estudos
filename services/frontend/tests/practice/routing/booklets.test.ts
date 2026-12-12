import { describe, expect, test } from "bun:test";
import { loadPage, matches, parameters } from "~/features/practice/routing";
import { located, origin } from "./fixture";

describe("practice navigation", () => {
  test("translates repeated selections without forwarding unrelated parameters", () => {
    const url = new URL(
      "/questoes?areas=humanas&areas=natureza&ordem=antigas&pagina=2&x=5",
      origin,
    );
    const query = parameters(url);

    expect(query.getAll("areas")).toEqual(["humanas", "natureza"]);
    expect(query.get("sort")).toBe("oldest");
    expect(query.get("page")).toBe("2");
    expect(query.has("x")).toBe(false);
    expect(matches("/questoes/1")).toBe(true);
    expect(matches("/questoesextras")).toBe(false);
  });

  test("requests the specified variant and the second group of thirty questions", async () => {
    const url = new URL("/provas/banca/2030?caderno=segundo&pagina=2", origin);
    const calls: string[] = [];
    await loadPage(url, async (path) => {
      calls.push(path);
      return Response.json({ exam: { id: "segundo" } });
    });

    expect(calls).toEqual(["/api/exams/segundo?pageSize=30&page=2"]);
  });

  test("preserves the booklet context and places the question in it", async () => {
    const calls: string[] = [];
    const page = await loadPage(
      new URL("/questoes/q?caderno=b", origin),
      async (path) => {
        calls.push(path);
        return Response.json(
          path.includes("/sequence?")
            ? located(2, 2, { id: "p", page: 1 }, null)
            : { id: "q" },
        );
      },
    );

    expect(calls).toEqual([
      "/api/questions/q?examId=b",
      "/api/questions/q/sequence?examId=b&pageSize=100",
    ]);
    expect(page).toMatchObject({
      id: "q",
      sequence: {
        kind: "caderno",
        scope: "b",
        position: 2,
        total: 2,
        previous: { id: "p" },
      },
    });
  });
});
