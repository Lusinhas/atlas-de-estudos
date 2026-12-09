import { describe, expect, test } from "bun:test";
import { pageTitle } from "~/application/routing";
import { loadPage } from "~/features/practice/routing";
import { activityPath, activityTitle } from "~/features/writing";
import { origin } from "./fixture";

describe("practice navigation", () => {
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
