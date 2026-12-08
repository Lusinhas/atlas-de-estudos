import { expect, test } from "bun:test";
import {
  arrival,
  legacyStep,
  linkStep,
  safeNext,
  withStep,
} from "~/features/identity/dialog/links";

const origin = "https://atlas.test";
const at = (path: string) => new URL(path, origin);

test("os links de entrada abrem a etapa certa da janela de acesso", () => {
  expect(linkStep(at("/?conta=entrar"))).toBe("entrar");
  expect(linkStep(at("/cadastro"))).toBe("cadastro");
  expect(linkStep(at("/aulas?acesso=recuperar"))).toBe("recuperar");
  expect(linkStep(at("/?acesso=equipe"))).toBe("equipe");
  expect(linkStep(at("/?conta=verificar"))).toBeUndefined();
  expect(linkStep(at("/aulas?conta=entrar"))).toBeUndefined();
  expect(legacyStep(at("/?acesso=entrar"))).toBeUndefined();
});

test("o destino depois da entrada aceita só caminhos da mesma origem", () => {
  expect(safeNext("/aulas/matematica?pagina=2", origin)).toBe(
    "/aulas/matematica?pagina=2",
  );
  expect(safeNext("/admin", origin, "staff")).toBe("/admin");

  for (const value of [
    "//evil.test",
    "/\\evil.test",
    "https://evil.test",
    "/%2f%2fx",
  ]) {
    expect(safeNext(value, origin)).toBeUndefined();
  }

  expect(safeNext("/a b", origin)).toBeUndefined();
  expect(safeNext(null, origin)).toBeUndefined();
});

test("o endereço da janela guarda a etapa e o destino e some ao fechar", () => {
  const open = withStep(at("/aulas?pagina=2"), "entrar", "/caderno");

  expect(open.pathname + open.search).toBe(
    "/aulas?pagina=2&acesso=entrar&next=%2Fcaderno",
  );
  expect(withStep(open).href).toBe(`${origin}/aulas?pagina=2`);
  expect(withStep(at("/?conta=entrar&senha=alterada"), "entrar").search).toBe(
    "?senha=alterada&acesso=entrar",
  );
});

test("a entrada leva ao destino, ao painel ou à mesma página", () => {
  expect(arrival(at("/aulas?acesso=entrar&next=/caderno"), false)).toBe("/caderno");
  expect(arrival(at("/?acesso=entrar"), true)).toBe("/");
  expect(arrival(at("/aulas/x?acesso=entrar"), false)).toBe("/aulas/x");
  expect(arrival(at("/?acesso=entrar&next=//evil.test"), true)).toBe("/");
});
