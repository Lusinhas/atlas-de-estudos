import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { currentLink, matchLinks, type SettingsMenu, SettingsNav } from "~/ui/settings";

const menu: SettingsMenu = {
  label: "Configurações da conta",
  context: "anabeatriz",
  groups: [
    {
      label: "Conta",
      links: [
        { href: "/conta", label: "Perfil", icon: "account" },
        {
          href: "/conta/seguranca",
          label: "Segurança",
          icon: "shield",
          keywords: "senha",
        },
      ],
    },
    {
      label: "Preferências",
      links: [{ href: "/conta/aparencia", label: "Aparência", icon: "appearance" }],
    },
  ],
};

test("marca o item mais específico do endereço", () => {
  expect(currentLink(menu, "/conta")).toBe("/conta");
  expect(currentLink(menu, "/conta/seguranca/chaves")).toBe("/conta/seguranca");
  expect(currentLink(menu, "/aulas")).toBeUndefined();
});

test("filtra os itens sem acentos e pelas palavras-chave, mantendo os grupos", () => {
  expect(matchLinks(menu, "seguranca")[0].links.map(({ label }) => label)).toEqual([
    "Segurança",
  ]);
  expect(matchLinks(menu, "senha")).toHaveLength(1);
  expect(matchLinks(menu, "aparencia")[0].label).toBe("Preferências");
  expect(matchLinks(menu, "inexistente")).toEqual([]);
  expect(matchLinks(menu, "  ")).toBe(menu.groups);
});

test("desenha a volta ao Atlas, o contexto, os grupos e a busca só depois do script", () => {
  const html = renderToStaticMarkup(
    createElement(SettingsNav, { menu, path: "/conta/seguranca" }),
  );

  expect(html).toContain('aria-label="Configurações da conta"');
  expect(html).toContain('href="/"');
  expect(html).toContain("Voltar ao Atlas");
  expect(html).toContain('class="settings-context">anabeatriz</p>');
  expect(html).toMatch(/<label class="settings-find" hidden="">/);
  expect(html).toMatch(/href="\/conta\/seguranca"[^>]*aria-current="page"/);
  expect(html).not.toMatch(/href="\/conta"[^>]*aria-current/);
});

test("usa o texto de apoio do menu na busca, com Buscar configurações por padrão", () => {
  const notebook = { ...menu, placeholder: "Buscar no caderno" };
  const own = renderToStaticMarkup(
    createElement(SettingsNav, { menu: notebook, path: "/conta" }),
  );
  const plain = renderToStaticMarkup(
    createElement(SettingsNav, { menu, path: "/conta" }),
  );

  expect(own).toContain('placeholder="Buscar no caderno"');
  expect(own).toContain('<span class="visually-hidden">Buscar no caderno</span>');
  expect(plain).toContain('placeholder="Buscar configurações"');
});
