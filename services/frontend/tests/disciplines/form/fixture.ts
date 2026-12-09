import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Input } from "~/features/editor/fields";

export const categories = [
  { id: "c1", slug: "natureza", name: "Ciências da Natureza" },
  { id: "c2", slug: "humanas", name: "Ciências Humanas" },
];

export function field(props: Parameters<typeof Input>[0]) {
  return renderToStaticMarkup(createElement(Input, props));
}
