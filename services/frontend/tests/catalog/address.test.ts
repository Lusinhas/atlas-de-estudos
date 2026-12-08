import { expect, test } from "bun:test";
import { resultsAddress } from "~/ui/catalog/query";

const site = "https://atlas.test";

test("o endereço dos resultados ignora a janela de acesso, o fragmento e a ordem", () => {
  expect(resultsAddress(`${site}/aulas?acesso=entrar&next=%2Fcaderno`)).toBe("/aulas");
  expect(resultsAddress(`${site}/aulas?formato=base&area=matematica#topo`)).toBe(
    resultsAddress(`${site}/aulas?area=matematica&formato=base`),
  );
});

test("um filtro ou uma página diferente muda o endereço dos resultados", () => {
  expect(resultsAddress(`${site}/aulas?area=matematica`)).not.toBe("/aulas");
  expect(resultsAddress(`${site}/questoes?pagina=2`)).toBe("/questoes?pagina=2");
});
