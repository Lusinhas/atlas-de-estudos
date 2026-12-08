import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { settingsMenu } from "~/application/routing/settings";
import { editorMenu, staffGroups } from "~/features/editor/navigation";
import { accountMenu } from "~/features/identity/settings";
import { type SettingsMenu, SettingsNav } from "~/ui/settings";

function labels(menu?: SettingsMenu) {
  return menu?.groups.map((group) => group.label);
}

function hrefs(menu?: SettingsMenu) {
  return menu?.groups.flatMap((group) => group.links.map((link) => link.href));
}

function nav(menu?: SettingsMenu) {
  if (!menu) {
    throw new Error("O menu de configurações precisa existir.");
  }

  return renderToStaticMarkup(createElement(SettingsNav, { menu, path: "/admin" }));
}

test("o menu editorial mostra todos os grupos enquanto não conhece o cargo", () => {
  const menu = editorMenu({ restricted: false });

  expect(labels(menu)).toEqual([
    "Conta",
    "Administração",
    "Coleções",
    "Ferramentas",
    "Acesso",
  ]);
  expect(hrefs(menu)).toContain("/admin/conta");
  expect(hrefs(menu)).toContain("/admin/secoes");
  expect(menu?.placeholder).toBe("Buscar na área editorial");
});

test("o menu editorial não repete o nome de quem entrou acima da busca", () => {
  const own = editorMenu(
    { restricted: false },
    { token: "t", username: "conferencia" },
  );
  const viewer = { restricted: true, id: "estudante", name: "coordenacao" };
  const delegated = editorMenu(viewer, { token: "t", role: "admin" });

  expect(nav(own)).not.toContain("conferencia");
  expect(nav(delegated)).not.toContain("coordenacao");
  expect(hrefs(own)).toContain("/admin/conta");
});

test("a sessão editorial própria leva a conta ao pé do menu lateral", () => {
  const own = editorMenu(
    { restricted: false },
    { token: "t", username: "conferencia" },
  );

  expect(own?.account?.name).toBe("conferencia");
  expect(own?.account?.role).toBe("Área editorial");
  expect(own?.account?.links.map((link) => link.href)).toEqual(["/admin/conta"]);
  expect(own?.account?.signout).toEqual({
    href: "/admin/conta",
    label: "Sair da área editorial",
    icon: "logout",
  });
});

test("a conta delegada e a área sem sessão não recebem a conta editorial", () => {
  const viewer = { restricted: true, id: "estudante", name: "coordenacao" };

  expect(editorMenu(viewer, { token: "t", role: "admin" })?.account).toBeUndefined();
  expect(editorMenu({ restricted: false })?.account).toBeUndefined();
  expect(editorMenu({ restricted: false }, { token: "t" })?.account?.name).toBe(
    "Conta editorial",
  );
});

test("o editor não recebe a auditoria nem o grupo de acesso", () => {
  const menu = editorMenu({ restricted: true }, { token: "t", role: "editor" });

  expect(labels(menu)).not.toContain("Acesso");
  expect(hrefs(menu)).toContain("/admin/transferir");
  expect(hrefs(menu)).not.toContain("/admin/auditoria");
  expect(hrefs(menu)).not.toContain("/admin/estudantes");
});

test("sem sessão editorial a área não troca o menu lateral", () => {
  expect(editorMenu({ restricted: false }, { section: "" })).toBeUndefined();
});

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
