import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Fields, locate } from "~/features/editor/detail";
import { fieldSets, values } from "~/features/editor/fields";
import { missingImage } from "~/features/editor/icons";
import type { EditorState } from "~/features/editor/session";
import { field } from "./fixture";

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
