import { expect, test } from "bun:test";
import { settingsMenu } from "~/application/routing/settings";
import { editorMenu, staffGroups } from "~/features/editor/navigation";
import { accountMenu } from "~/features/identity/settings";
import { labels, nav } from "./fixture";

test("a conta delegada da equipe leva o grupo Conta às páginas da conta", () => {
  const viewer = { restricted: true, id: "estudante", name: "coordenacao" };
  const menu = editorMenu(viewer, { token: "t", role: "admin" });

  expect(menu?.groups[0].links.map((link) => link.href)).toEqual([
    "/conta",
    "/conta/seguranca",
    "/conta/aparencia",
    "/conta/caderno",
  ]);
  expect(labels(menu)).toContain("Acesso");
});

test("o menu da conta acrescenta a área editorial só para a equipe", () => {
  const aluna = { name: "aluna", editorial: false };
  const editora = { name: "editora", editorial: true };
  const student = accountMenu(aluna, staffGroups());
  const editor = accountMenu(editora, staffGroups({ role: "editor" }));

  expect(labels(student)).toEqual(["Conta"]);
  expect(nav(student)).not.toContain("aluna");
  expect(labels(editor)).toEqual(["Conta", "Administração", "Coleções", "Ferramentas"]);
  expect(nav(editor)).not.toContain("editora");
});

test("o registro de menus repassa os dados da página aos menus da equipe", () => {
  const student = { restricted: true, id: "e", name: "editora", editorial: true };
  const data = { token: "t", role: "editor" };

  expect(labels(settingsMenu("/admin/aulas", student, data))).not.toContain("Acesso");
  expect(labels(settingsMenu("/conta/seguranca", student, data))).toEqual([
    "Conta",
    "Administração",
    "Coleções",
    "Ferramentas",
  ]);
  expect(settingsMenu("/admin", student, { section: "" })).toBeUndefined();
  expect(settingsMenu("/aulas", student, data)).toBeUndefined();
});
