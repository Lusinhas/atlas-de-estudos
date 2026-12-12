import { expect, test } from "bun:test";
import { columns, recordDisplay, rowActions } from "~/features/editor/records";

test("as listagens mostram contagens, categoria e disciplina", () => {
  const area = recordDisplay("categorias", {
    name: "Ciências da Natureza",
    slug: "natureza",
    iconPreset: "flask",
    courseCount: 2,
    subjectCount: 1,
  });
  const course = recordDisplay("disciplinas", {
    title: "Química",
    slug: "quimica",
    areaName: "Ciências da Natureza",
    moduleCount: 1,
  });
  const stage = recordDisplay("etapas", {
    title: "Misturas",
    slug: "misturas",
    courseTitle: "Química",
    lessonCount: 0,
  });

  const cells = (section: string, item: Record<string, unknown>) =>
    columns(section).cells.map((cell) => [cell.label, cell.value(item, "/admin/x")]);

  expect(area).toEqual({ title: "Ciências da Natureza", detail: "natureza" });
  expect(course).toEqual({ title: "Química", detail: "quimica" });
  expect(stage).toEqual({ title: "Misturas", detail: "misturas" });
  expect(
    cells("categorias", { name: "Natureza", iconPreset: "flask", courseCount: 2 }),
  ).toEqual([
    ["Ícone", "Frasco de laboratório"],
    [
      "Disciplinas",
      {
        text: "2 disciplinas",
        href: "/admin/x#disciplinas",
        label: "Ver 2 disciplinas de Natureza",
      },
    ],
    ["Assuntos", ""],
  ]);
  expect(
    cells("disciplinas", { title: "Química", areaName: "Natureza", moduleCount: 1 }),
  ).toEqual([
    ["Categoria", "Natureza"],
    ["Ícone", "Sem ícone"],
    [
      "Etapas",
      { text: "1 etapa", href: "/admin/x#etapas", label: "Ver 1 etapa de Química" },
    ],
  ]);
  expect(cells("etapas", { courseTitle: "Química", lessonCount: 0 })).toEqual([
    ["Disciplina", "Química"],
    ["Aulas", "0"],
  ]);
});

test("as linhas de categoria e disciplina criam o filho com o vínculo preenchido", () => {
  expect(rowActions("categorias", { slug: "natureza", name: "Natureza" })).toEqual([
    {
      text: "Nova disciplina",
      href: "/admin/disciplinas/novo?categoria=natureza",
      label: "Nova disciplina em Natureza",
    },
  ]);
  expect(rowActions("disciplinas", { id: "d1", title: "Química" })).toEqual([
    {
      text: "Nova etapa",
      href: "/admin/etapas/novo?disciplina=d1",
      label: "Nova etapa em Química",
    },
  ]);
  expect(rowActions("aulas", { id: "a1" })).toEqual([]);
});
