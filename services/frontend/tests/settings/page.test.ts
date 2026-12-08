import { expect, test } from "bun:test";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SettingRow, SettingsFooter, SettingsSection } from "~/ui/settings";

function section(footer?: ReactNode) {
  const row = SettingRow({ id: "nome", title: "Nome" });

  return renderToStaticMarkup(
    SettingsSection({ id: "perfil", title: "Perfil", footer, children: row }),
  );
}

test("fecha a caixa de configurações com o rodapé de nota e ações", () => {
  const button = createElement("button", { type: "submit" }, "Salvar seções");
  const footer = SettingsFooter({ note: "6 de 6 seções visíveis", children: button });
  const html = section(footer);

  expect(html).toMatch(
    /<div class="settings-rows">.*<div class="settings-foot">.*<\/div><\/div><\/section>$/,
  );
  expect(html).toContain('<p class="settings-note">6 de 6 seções visíveis</p>');
  expect(html).toContain(
    '<div class="settings-actions"><button type="submit">Salvar seções</button></div>',
  );
});

test("dispensa o rodapé e a nota quando não há ações", () => {
  const plain = createElement("button", { type: "button" }, "Salvar");
  const footer = SettingsFooter({ children: plain });

  expect(section()).not.toContain("settings-foot");
  expect(renderToStaticMarkup(footer)).not.toContain("settings-note");
});
