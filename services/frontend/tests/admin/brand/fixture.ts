import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteIdentity } from "~/features/admin/brand";
import { parseSite } from "~/ui/brand";

export const icon = {
  key: "beef",
  url: "/api/site/icon/beef.png",
  width: 256,
  height: 256,
};
export const custom = parseSite({
  name: "Cursinho Popular",
  shortName: "Cursinho",
  icon,
});
export const upload = {
  blob: new Blob(["png"]),
  url: "blob:icone",
  width: 512,
  height: 512,
};

export function panel(identity = custom) {
  return renderToStaticMarkup(createElement(SiteIdentity, { identity, token: "csrf" }));
}
