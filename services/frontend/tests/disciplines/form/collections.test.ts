import { expect, test } from "bun:test";
import { fieldSets } from "~/features/editor/fields";
import { collections } from "~/features/editor/navigation";
import { resources } from "~/features/editor/session";
import { categories, field } from "./fixture";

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
  expect(lesson).toContain('role="combobox"');
  expect(lesson).toContain('<span class="editor-relation-title">Misturas</span>');
  expect(lesson).toContain('<span class="editor-relation-detail">Química</span>');
  expect(lesson).not.toContain("datalist");
  expect(lesson).not.toContain("Identificador");
});
