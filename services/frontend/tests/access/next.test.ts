import { expect, test } from "bun:test";
import { safeNext } from "~/features/identity/dialog/links";
import { destination, returnPath } from "~/features/identity/session";

const origin = "https://atlas.test";

function server(next: string) {
  return destination(new URL(`/entrar?next=${encodeURIComponent(next)}`, origin));
}

test("the browser and the server accept the same return paths", () => {
  for (const next of ["/aulas/matematica?pagina=2", "/conta/seguranca", "/caderno"]) {
    expect(safeNext(next, origin)).toBe(next);
    expect(server(next)).toBe(next);
  }
});

test("neither side returns to the API or to another origin", () => {
  for (const next of ["/api/student/session", "//evil.test", "/%2f%2fx", "/x\\y"]) {
    expect(safeNext(next, origin)).toBeUndefined();
    expect(server(next)).toBe("/conta");
  }
});

test("both sides drop private query parameters", () => {
  const next = "/questoes/1?examId=prova&busca=segredo&token=abc";

  expect(safeNext(next, origin)).toBe("/questoes/1?examId=prova");
  expect(server(next)).toBe("/questoes/1?examId=prova");
});

test("only the staff entry may return to the editorial area", () => {
  expect(returnPath("/admin/questoes", origin, "staff")).toBe("/admin/questoes");
  expect(safeNext("/admin", origin)).toBeUndefined();
  expect(server("/admin")).toBe("/conta");
});
