import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type SettingsMenu, SettingsNav } from "~/ui/settings";

export function labels(menu?: SettingsMenu) {
  return menu?.groups.map((group) => group.label);
}

export function hrefs(menu?: SettingsMenu) {
  return menu?.groups.flatMap((group) => group.links.map((link) => link.href));
}

export function nav(menu?: SettingsMenu) {
  if (!menu) {
    throw new Error("O menu de configurações precisa existir.");
  }

  return renderToStaticMarkup(createElement(SettingsNav, { menu, path: "/admin" }));
}
