import { personal, sectionNames, sections, within } from "./sections";

const destinations = [
  ...sections.map(({ href }) => href),
  ...personal.map(([href]) => href),
];

export function sectionOrder(path: string) {
  return destinations.findIndex((href) => within(path, href));
}

export function betweenSections(from: number, to: number) {
  const source = destinations[from];
  const target = destinations[to];
  const editorial = source === "/admin" || target === "/admin";

  return !!source && !!target && source !== target && !editorial;
}

export function sectionLink(path: string) {
  const destination = destinations[sectionOrder(path)];
  const href = path === "/busca" ? path : destination;

  if (href && href !== "/") {
    return { href, label: sectionNames[href] };
  }
}
