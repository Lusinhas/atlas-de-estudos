import { renderToStaticMarkup } from "react-dom/server";

export const flask = { kind: "preset", name: "flask" } as const;
export const globe = { kind: "preset", name: "globe" } as const;
export const photo = {
  kind: "image",
  key: "media/tubo de ensaio.png",
  alt: "Tubo",
} as const;

export function markup(element: Parameters<typeof renderToStaticMarkup>[0]) {
  return renderToStaticMarkup(element);
}
