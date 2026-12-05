import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Mark } from "~/ui/common/mark";

export function favicon() {
  return renderToStaticMarkup(createElement(Mark));
}
