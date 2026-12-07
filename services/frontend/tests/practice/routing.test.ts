import { describe, expect, test } from "bun:test";
import { pageTitle } from "~/application/routing";
import { loadPage, matches, parameters } from "~/features/practice/routing";

const origin = "https://atlas.example";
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

  test("preserves the booklet context on an individual question", async () => {
    let called = "";
    await loadPage(new URL("/questoes/q?caderno=b", origin), async (path) => {
      called = path;
      return Response.json({ id: "q" });
    });

    expect(called).toBe("/api/questions/q?examId=b");
  });

  test("uses the first available booklet for a bare institution and year", async () => {
    const urls: string[] = [];
    await loadPage(new URL("/provas/uem/2024", origin), async (path) => {
      urls.push(path);
      return Response.json(
        path.startsWith("/api/exams?") ? { items: [{ id: "primeiro" }] } : {},
      );
    });

    expect(urls).toEqual([
      "/api/exams?institutions=uem&years=2024&pageSize=1",
      "/api/exams/primeiro?pageSize=30",
    ]);
  });

  test("titles each question page with its number and booklet", () => {
    const url = new URL("/questoes/q1", origin);
    const question = { number: 7, exam: { title: "Caderno azul" } };

    expect(pageTitle(url, 200, question)).toBe(
      "Questão 7 · Caderno azul · Atlas de Estudos",
    );
    expect(pageTitle(url, 200, { number: 3 })).toBe("Questão 3 · Atlas de Estudos");
    expect(pageTitle(new URL("/provas/x/2026", origin), 200, question)).toBe(
      "Caderno azul · Atlas de Estudos",
    );
  });
});
