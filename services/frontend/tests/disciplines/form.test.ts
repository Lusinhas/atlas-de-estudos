import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Fields, locate } from "~/features/editor/detail";
import { fieldSets, Input, values } from "~/features/editor/fields";
import { missingImage } from "~/features/editor/icons";
import { collections } from "~/features/editor/navigation";
import { columns, recordDisplay, rowActions } from "~/features/editor/records";
import { type EditorState, resources } from "~/features/editor/session";

const categories = [
  { id: "c1", slug: "natureza", name: "Ciências da Natureza" },
  { id: "c2", slug: "humanas", name: "Ciências Humanas" },
];

function field(props: Parameters<typeof Input>[0]) {
  return renderToStaticMarkup(createElement(Input, props));
}

test("as coleções de estrutura aparecem antes das aulas e usam os recursos da API", () => {
  expect(collections.slice(0, 4)).toEqual([
    "categorias",
    "disciplinas",
    "etapas",
    "aulas",
  ]);
  expect(resources.categorias[0]).toBe("areas");
  expect(resources.disciplinas[0]).toBe("courses");
  expect(resources.etapas[0]).toBe("modules");
  expect(fieldSets.areas).toEqual(["name", "slug", "description", "position", "icon"]);
  expect(fieldSets.modules).toEqual([
    "courseId",
    "title",
    "slug",
    "description",
    "position",
  ]);
});

test("a categoria da disciplina é uma lista obrigatória das categorias cadastradas", () => {
  const html = field({
    name: "area",
    value: "natureza",
    options: categories,
    resource: "courses",
    required: true,
  });

  expect(html).toContain("<label");
  expect(html).toContain(">Categoria</label>");
  expect(html).toContain('<select id="');
  expect(html).toContain('required=""');
  expect(html).toContain('<option value="">Escolha uma categoria</option>');
  expect(html).toContain(
    '<option value="natureza" selected="">Ciências da Natureza</option>',
  );
  expect(html).toContain('<option value="humanas">Ciências Humanas</option>');
});

test("a etapa escolhe a disciplina e a aula mostra a disciplina de cada etapa", () => {
  const courses = [{ id: "d1", title: "Química" }];
  const modules = [{ id: "m1", title: "Misturas", courseTitle: "Química" }];
  const course = field({
    name: "courseId",
    value: "",
    options: courses,
    resource: "modules",
  });
  const lesson = field({
    name: "moduleId",
    value: "m1",
    options: modules,
    resource: "lessons",
  });

  expect(course).toContain(
    '<option value="" selected="">Escolha uma disciplina</option>',
  );
  expect(course).toContain('<option value="d1">Química</option>');
  expect(lesson).toContain(">Etapa vinculada</label>");
  expect(lesson).toContain('value="Misturas · Química"/>');
  expect(lesson).toContain('<input type="hidden" name="moduleId" value="m1"/>');
  expect(lesson).toContain('<option value="Misturas · Química" label="m1"></option>');
  expect(lesson).toContain("Identificador: m1");
});

test("o identificador da categoria fica somente para leitura depois da criação", () => {
  const item = { id: "c1", name: "Ciências da Natureza", slug: "natureza" };
  const record = (state: EditorState) =>
    renderToStaticMarkup(
      createElement(Fields, { state, fields: fieldSets.areas, draft: state.item }),
    );
  const editing = record({ section: "categorias", id: "c1", item, token: "t" });
  const creating = record({ section: "categorias", id: "novo", token: "t" });

  expect(editing.match(/readonly=""/gi)).toHaveLength(1);
  expect(editing).toContain("O identificador da categoria não muda depois da criação.");
  expect(creating).not.toMatch(/readonly/i);
  expect(creating).toContain("Use letras sem acento, números, hífens ou sublinhados.");
  expect(creating).toContain(">Nome da categoria</label>");
  expect(creating.match(/required=""/g)).toHaveLength(2);
});

test("sem categorias cadastradas, a disciplina explica onde criar a primeira", () => {
  const html = renderToStaticMarkup(
    createElement(Fields, {
      state: { section: "disciplinas", id: "novo", token: "t", options: [] },
      fields: fieldSets.courses,
    }),
  );

  expect(html).toContain(
    "Nenhuma categoria cadastrada. Crie uma em Categorias antes da disciplina.",
  );
  expect(html).toContain(">Ícone</legend>");
});

test("o erro de um campo fica ao lado dele e marca o controle como inválido", () => {
  const message =
    "Use no identificador letras sem acento, números, hífens ou sublinhados.";
  const html = field({
    name: "slug",
    value: "Química",
    resource: "courses",
    hint: "Use letras sem acento, números, hífens ou sublinhados.",
    problem: message,
  });

  expect(html).toContain('aria-invalid="true"');
  expect(html).toMatch(/aria-describedby="[^"]+-hint [^"]+-problem"/);
  expect(html).toContain(`<span>${message}</span>`);
});

test("descrição e posição são texto simples e número", () => {
  const data = new FormData();

  data.set("description", "Primeira linha.\n\nSegunda linha.");
  data.set("position", "3");

  expect(
    values(data, ["description", "position"], { description: "", position: 0 }),
  ).toEqual({
    description: "Primeira linha.\n\nSegunda linha.",
    position: 3,
  });
});

test("as mensagens da API indicam o campo ou a exclusão recusada", () => {
  const fail = (message: string) => new Error(message);

  expect(locate(fail("Já existe uma disciplina com este identificador."))?.field).toBe(
    "slug",
  );
  expect(locate(fail("Escolha uma categoria cadastrada."))?.field).toBe("area");
  expect(locate(fail("Escolha uma disciplina cadastrada."))?.field).toBe("courseId");
  expect(locate(fail("A imagem do ícone não foi encontrada."))?.field).toBe("icon");
  expect(locate(fail(missingImage))?.field).toBe("icon");
  expect(locate(fail("Confira os dados enviados."))).toBeUndefined();
  expect(
    locate(
      fail("Mova as disciplinas e os assuntos antes de excluir a categoria."),
      "remove",
    ),
  ).toEqual({
    field: "remove",
    message: "Mova as disciplinas e os assuntos antes de excluir a categoria.",
  });
});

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
