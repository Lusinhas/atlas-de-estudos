import { describe, expect, test } from "bun:test";
import { loadPage } from "~/features/practice/routing";
import { listLink, questionRoute } from "~/features/questions/sheet";
import { located, origin } from "./fixture";

describe("practice navigation", () => {
  test("asks the server once for the neighbors in the filtered bank", async () => {
    const calls: string[] = [];
    const url = new URL("/questoes/c?lista=anos%3D2026%26pagina%3D2", origin);
    const page = await loadPage(url, async (path) => {
      calls.push(path);
      return Response.json(
        path.includes("/sequence?")
          ? located(19, 37, { id: "b", page: 1 }, { id: "d", page: 3 })
          : { id: "c" },
      );
    });

    expect(calls).toEqual([
      "/api/questions/c",
      "/api/questions/c/sequence?pageSize=18&years=2026&page=2",
    ]);
    expect(page).toMatchObject({
      sequence: {
        kind: "lista",
        scope: "anos=2026&pagina=2",
        position: 19,
        total: 37,
        previous: { id: "b", page: 1 },
        next: { id: "d", page: 3 },
      },
    });
  });

  test("keeps the list link when the question left the filtered results", async () => {
    const page = await loadPage(new URL("/questoes/z?lista=", origin), async (path) =>
      path.includes("/sequence?")
        ? Response.json({ error: { code: "NOT_FOUND" } }, { status: 404 })
        : Response.json({ id: "z" }),
    );

    expect(page).toEqual({ id: "z", sequence: { kind: "lista", scope: "" } });
  });

  test("omits an empty list from question links", () => {
    expect(listLink("a", "")).toBe("/questoes/a");
    expect(listLink("a", "pagina=1")).toBe("/questoes/a");
    expect(listLink("a", "", 2)).toBe("/questoes/a?lista=pagina%3D2");
    expect(listLink("a", "anos=2026")).toBe("/questoes/a?lista=anos%3D2026");
  });

  test("a bare question address walks the whole bank", async () => {
    const calls: string[] = [];
    const page = await loadPage(new URL("/questoes/c", origin), async (path) => {
      calls.push(path);
      return Response.json(
        path.includes("/sequence?")
          ? located(2, 5, { id: "b", page: 1 }, { id: "d", page: 1 })
          : { id: "c" },
      );
    });

    expect(calls).toEqual([
      "/api/questions/c",
      "/api/questions/c/sequence?pageSize=18",
    ]);
    expect(page).toMatchObject({
      sequence: { kind: "lista", scope: "", position: 2, total: 5 },
    });
  });

  test("the whole bank route goes back to the bank without a list", () => {
    const sequence = {
      kind: "lista" as const,
      scope: "",
      position: 2,
      total: 5,
      previous: { id: "b", page: 1 },
    };
    const route = questionRoute(
      { id: "c", number: 2, sequence } as never,
      new URL("/questoes/c", origin),
    );

    expect(route.back).toEqual({ href: "/questoes#q-c", label: "Voltar ao banco" });
    expect(route.previous).toBe("/questoes/b");
    expect(route.position).toBe("Questão 2 de 5 no banco");
  });

  test("a bare question outside the bank keeps the plain route", async () => {
    const page = await loadPage(new URL("/questoes/z", origin), async (path) =>
      path.includes("/sequence?")
        ? Response.json({ error: { code: "NOT_FOUND" } }, { status: 404 })
        : Response.json({ id: "z" }),
    );

    expect(page).toEqual({ id: "z" });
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
});
