import { describe, expect, test } from "bun:test";
import { pageTitle } from "~/application/routing";
import { loadPage, matches, parameters } from "~/features/practice/routing";
import { activityPath, activityTitle } from "~/features/writing";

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

  test("preserves the booklet context and places the question in it", async () => {
    const calls: string[] = [];
    const page = await loadPage(
      new URL("/questoes/q?caderno=b", origin),
      async (path) => {
        calls.push(path);
        const questions = { items: [{ id: "p" }, { id: "q" }], page: 1, pageSize: 100 };
        return Response.json(
          path.startsWith("/api/exams/")
            ? { questions: { ...questions, total: 2 } }
            : { id: "q" },
        );
      },
    );

    expect(calls).toEqual([
      "/api/questions/q?examId=b",
      "/api/exams/b?pageSize=100&page=1",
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

  test("walks the filtered bank across pages to find the neighbors", async () => {
    const calls: string[] = [];
    const url = new URL("/questoes/c?lista=anos%3D2026%26pagina%3D2", origin);
    const pages: Record<string, string[]> = { "2": ["c"], "1": ["a", "b"], "3": ["d"] };
    const page = await loadPage(url, async (path) => {
      calls.push(path);
      const number = new URL(path, origin).searchParams.get("page") ?? "";
      const items = (pages[number] ?? []).map((id) => ({ id }));
      return Response.json(
        path.startsWith("/api/questions?") ? listing(items, number) : { id: "c" },
      );
    });

    expect(calls).toEqual([
      "/api/questions/c",
      "/api/questions?pageSize=18&years=2026&page=2",
      "/api/questions?pageSize=18&years=2026&page=1",
      "/api/questions?pageSize=18&years=2026&page=3",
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
      Response.json(
        path.startsWith("/api/questions?") ? listing([], "1") : { id: "z" },
      ),
    );

    expect(page).toEqual({ id: "z", sequence: { kind: "lista", scope: "" } });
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

  test("reads each listing once, with its facets and the requested order", async () => {
    const calls: string[] = [];
    const read = async (url: string) => {
      await loadPage(new URL(url, origin), async (path) => {
        calls.push(path);
        return Response.json({ items: [], total: 0, page: 1, pageSize: 18 });
      });
    };

    await read("/provas?anos=2026&bancas=x&ordem=antigas");
    await read("/redacoes?instituicoes=enem");
    await read("/redacoes/modelos?bancas=Fuvest&ordem=antigas");
    await read("/redacoes/repertorios");

    expect(calls).toEqual([
      "/api/exams?pageSize=18&years=2026&boards=x&sort=oldest",
      "/api/essays?pageSize=18&institutions=enem",
      "/api/essay-library",
      "/api/models?pageSize=18&boards=Fuvest&sort=oldest",
      "/api/essay-library",
      "/api/repertoires?pageSize=18",
      "/api/essay-library",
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

  test("titles the model page with the model heading", async () => {
    const url = new URL("/redacoes/modelos/trajeto", origin);
    const calls: string[] = [];
    const page = await loadPage(url, async (path) => {
      calls.push(path);
      return Response.json({ slug: "trajeto", title: "Um trajeto a pé" });
    });

    expect(calls).toEqual(["/api/models/trajeto"]);
    expect(page).toEqual({ model: { slug: "trajeto", title: "Um trajeto a pé" } });
    expect(pageTitle(url, 200, page)).toBe("Um trajeto a pé · Atlas de Estudos");
  });

  test("names the repertoire and the activity in their page data", async () => {
    const send = async () =>
      Response.json({ slug: "mapas", name: "Mapas de percurso" });
    const reference = await loadPage(
      new URL("/redacoes/repertorios/mapas", origin),
      send,
    );
    const activity = await loadPage(new URL(activityPath, origin), send);

    expect(reference).toEqual({
      reference: { slug: "mapas", name: "Mapas de percurso" },
    });
    expect(activity).toEqual({
      activity: { slug: "convocacao-comunitaria", title: activityTitle },
    });
  });

  test("reads a proposal whose address repeats an object key", async () => {
    const calls: string[] = [];
    await loadPage(new URL("/redacoes/constructor", origin), async (path) => {
      calls.push(path);
      return Response.json({ essay: { id: "constructor" } });
    });

    expect(calls).toEqual(["/api/essays/constructor"]);
  });
});

function listing(items: { id: string }[], page: string) {
  return { items, page: Number(page), pageSize: 18, total: 37 };
}
