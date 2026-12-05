import { expect, test } from "bun:test";
import { screens } from "~/appearance/visual/cases";
import { exams, practiceCases } from "./index";
import { passage } from "./reading";
import { essays } from "./writing";

const boards = ["a", "a", "b", "c"];
const originalEssay = screens.proposta.split("/").at(-1);
const originalQuestion = screens.questao.split("/").at(-1);
const board = (slug: string) => ({ slug, shortName: slug.toUpperCase() });
const exam = (slug: string) => ({
  id: `caderno-${slug}`,
  year: 2025,
  booklet: `Caderno ${slug}`,
  institution: board(slug),
  questionCount: 3,
});

function document(path: string): unknown {
  const url = new URL(path, "http://localhost");
  const [, , collection, id] = url.pathname.split("/");
  const area = id?.split("-").at(-1) ?? "";

  switch (collection) {
    case "institutions":
      return { items: boards.map(board) };
    case "exams":
      return id
        ? {
            exam: exam(area),
            questions: { items: [originalQuestion, area, area].map((id) => ({ id })) },
          }
        : { items: [exam(url.searchParams.get("institutions") ?? "")] };
    case "questions":
      return {
        id,
        code: 4,
        exam: { institution: board(area) },
        statement: [{ type: "paragraph", text: "Trecho público do enunciado." }],
      };
    case "essays": {
      const row = { id, institution: board(area) };
      const prompt = (id: string | undefined, slug: string) => ({
        id,
        institution: board(slug),
      });
      return id
        ? {
            essay: {
              ...row,
              title: `Proposta ${id}`,
              context: [{ type: "quote", text: "Um trecho do texto motivador." }],
            },
          }
        : { items: [prompt(originalEssay, "a"), prompt("a", "a"), prompt("b", "b")] };
    }
  }

  throw new Error(`Recurso inesperado no teste: ${path}`);
}

test("compara duas bancas e reconhece o conteúdo das questões e das redações", async () => {
  const calls: string[] = [];
  const pages = await practiceCases(async (path) => {
    calls.push(path);
    return document(path);
  });

  expect(pages.map(({ path }) => path)).toEqual([
    "/provas?instituicoes=a",
    "/provas/a/2025?caderno=caderno-a",
    "/questoes/a",
    "/provas?instituicoes=b",
    "/provas/b/2025?caderno=caderno-b",
    "/questoes/b",
    "/redacoes/a",
    "/redacoes/b",
  ]);
  expect(new Set(calls).size).toBe(calls.length);
  expect(calls).not.toContain(`/api/questions/${originalQuestion}`);
  expect(pages[2].regions[1].expected).toBe("Trecho público do enunciado");
  expect(pages[6].regions[1].expected).toBe("Um trecho do texto motivador");
});

test("identifica falha do filtro ou ausência de material publicado", async () => {
  const ignored = async (path: string) =>
    path.startsWith("/api/exams?") ? { items: [exam("outra")] } : document(path);

  await expect(exams(ignored, new Set())).rejects.toThrow("ignorou o filtro");
  await expect(essays(async () => ({ items: [] }), new Set())).rejects.toThrow(
    "redação com texto de apoio",
  );
  expect(passage("enunciado", [{ type: "figure", text: "Legenda da figura." }])).toBe(
    undefined,
  );
});
