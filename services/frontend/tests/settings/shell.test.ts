import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Side, type Viewer } from "~/ui/header";
import type { SettingsMenu } from "~/ui/settings";

const student: Viewer = {
  signedIn: true,
  name: "anabeatriz",
  staff: false,
  editorial: false,
  restricted: true,
  registration: false,
};
const settings: SettingsMenu = {
  label: "Configurações da conta",
  groups: [{ links: [{ href: "/conta", label: "Perfil", icon: "account" }] }],
};

function side(path: string, viewer: Viewer, menu?: SettingsMenu) {
  const url = new URL(path, "https://atlas.example");

  return renderToStaticMarkup(createElement(Side, { url, viewer, settings: menu }));
}

test("fixa a conta no pé do menu com o nome, a engrenagem e o menu da conta", () => {
  const html = side("/aulas", student);

  expect(html).toContain('class="side-foot"');
  expect(html).toContain('aria-label="Menu da conta de anabeatriz"');
  expect(html).toContain('class="side-name">anabeatriz</span>');
  expect(html).toContain('aria-label="Configurações da conta"');
  expect(html).toContain('id="menu-conta"');
  expect(html).toContain('data-signout="/?conta=entrar"');
  expect(html).toContain('name="aparencia-conta"');
  expect(html).not.toContain("Área editorial");
  expect(html).not.toContain('href="/caderno"');
});

test("oferece a área editorial à equipe e a saída para a tela de entrada aberta", () => {
  const html = side("/aulas", { ...student, staff: true, restricted: false });

  expect(html).toContain('href="/admin"');
  expect(html).toContain("Equipe editorial");
  expect(html).toContain('data-signout="/entrar"');
});

test("reúne os créditos, a documentação e o acesso da equipe no menu Mais", () => {
  const html = side("/", { ...student, editorial: true });

  expect(html).toContain('popoverTarget="menu-mais"');
  expect(html).toContain('aria-label="Sobre o Atlas"');
  expect(html).toContain("Créditos das artes");
  expect(html).toContain('href="/api/docs"');
  expect(html).toContain("Acesso da equipe");
  expect(side("/", student)).not.toContain("Acesso da equipe");
});

test("mostra Entrar e Criar conta para quem visita uma instalação aberta", () => {
  const visitor = { ...student, signedIn: false, name: undefined, registration: true };
  const html = side("/", visitor);

  expect(html).toContain('href="/?conta=entrar"');
  expect(html).toContain('href="/?conta=cadastro"');
  expect(html).not.toContain('id="menu-conta"');
  expect(html).not.toContain("Seu caderno");
});

test("mostra a conta da sessão editorial, sem os botões de quem visita", () => {
  const link = { href: "/admin/conta", label: "Conta editorial", icon: "key" };
  const signout = { ...link, label: "Sair da área editorial", icon: "logout" };
  const team = { name: "conferencia", role: "Área editorial", links: [link], signout };
  const viewer = { ...student, staff: true, registration: true, team };
  const html = side("/admin", viewer, settings);

  expect(html).toContain('aria-label="Menu da conta de conferencia"');
  expect(html).toContain('class="side-name">conferencia</span>');
  expect(html).toContain("<span>Área editorial</span>");
  expect(html).toContain('href="/admin/conta"');
  expect(html).toContain('data-team-signout=""');
  expect(html).toContain("Sair da área editorial");
  expect(html).not.toContain("Criar conta");
  expect(html).not.toContain('href="/?conta=entrar"');
  expect(html).not.toContain("Acesso da equipe");
  expect(html).not.toContain("Minha conta");
  expect(html).not.toContain("data-sync-status");
});

test("troca as seções pelo menu de configurações da página", () => {
  const html = side("/conta", student, settings);

  expect(html).toContain('data-mode="settings"');
  expect(html).toContain("Voltar ao Atlas");
  expect(html).not.toContain('aria-label="Seções de estudo"');
  expect(html).not.toContain("Seu caderno");
  expect(html).toContain('class="side-foot"');
});
