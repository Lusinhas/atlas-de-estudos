import { expect, test } from "bun:test";
import { activeNames, cleanQuery } from "../../src/data/filters";

test("os filtros contam controles preenchidos, independentemente do envio", () => {
  const fields = new FormData();
  fields.set("pagina", "7");
  fields.set("secao", "arquivo");
  fields.set("busca", "  ");

  expect(activeNames(fields)).toBe("");
  fields.set("areas", "humanas");
  fields.set("anos", "2027");
  expect(activeNames(fields)).toBe("anos areas");
  expect(cleanQuery("/provas", "?pagina=7&anos=2027&secao=arquivo")).toBe(
    "/provas?secao=arquivo",
  );
});
