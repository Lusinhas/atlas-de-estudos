import { expect, test } from "bun:test";

import { downloadId } from "../../src/pages/pilots/offline/selection";

const items = [{ id: "escala" }, { id: "curvas" }];

test("o catálogo pode selecionar uma aula ao se recuperar de uma falha", () => {
  expect(downloadId([])).toBe("");
  expect(downloadId(items)).toBe("escala");
  expect(downloadId(items, "curvas")).toBe("curvas");
});

test("a seleção local vale enquanto a aula e o endereço permanecem disponíveis", () => {
  const choice = { id: "curvas" };

  expect(downloadId(items, undefined, choice)).toBe("curvas");
  expect(downloadId(items.slice(0, 1), undefined, choice)).toBe("escala");
  expect(downloadId(items, "escala", choice)).toBe("escala");
  expect(downloadId(items, "indisponivel")).toBe("escala");
});
