import { expect, test } from "bun:test";
import { editorMenu } from "~/features/editor/navigation";
import { hrefs, labels, nav } from "./fixture";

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
