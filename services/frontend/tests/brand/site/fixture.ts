import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Brand, parseSite, SiteProvider } from "~/ui/brand";

export const icon = {
  key: "a1b2",
  url: "/api/site/icon/a1b2.png",
  width: 512,
  height: 512,
};
export const custom = parseSite({
  name: "Cursinho Popular da Vila",
  shortName: "Cursinho",
  icon,
  version: "7",
});

export function branded(site = custom, still = false) {
  const children = createElement(Brand, { still });

  return renderToStaticMarkup(createElement(SiteProvider, { site, children }));
}
