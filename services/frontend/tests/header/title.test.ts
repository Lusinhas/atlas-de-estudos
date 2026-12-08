import { expect, test } from "bun:test";
import { pageTitle } from "~/application/routing";

const origin = "https://atlas.test";

function title(path: string, data: unknown) {
  return pageTitle(new URL(path, origin), 200, data);
}

test("o título da aba usa o nome do repertório e o título da atividade", () => {
  expect(
    title("/redacoes/repertorios/mobilidade", {
      reference: { name: "Mobilidade urbana" },
    }),
  ).toBe("Mobilidade urbana · Atlas de Estudos");
  expect(
    title("/redacoes/atividades/convocacao", {
      activity: { slug: "convocacao", title: "Convocação para uma reunião" },
    }),
  ).toBe("Convocação para uma reunião · Atlas de Estudos");
});

test("prefere o título ao nome e cai na seção sem dado", () => {
  expect(
    title("/redacoes/modelos/trajeto", {
      model: { title: "Um trajeto a pé", name: "trajeto" },
    }),
  ).toBe("Um trajeto a pé · Atlas de Estudos");
  expect(title("/redacoes/atividades/convocacao", { activity: "convocacao" })).toBe(
    "Oficina de redação · Atlas de Estudos",
  );
  expect(title("/caderno/sincronizacao", null)).toBe(
    "Sincronização · Atlas de Estudos",
  );
});
