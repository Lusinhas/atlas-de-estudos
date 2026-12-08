import { personal, sectionNames, sections, within } from "./sections";

const destinations = [
  ...sections.map(({ href }) => href),
  ...personal.map(([href]) => href),
];

export function isSectionPage(path: string) {
  return path !== "/admin" && destinations.includes(path);
}

export function sectionOrder(path: string) {
  return destinations.findIndex((href) => within(path, href));
}

export function sectionSlide(from: number, to: number, distance: number) {
  const source = destinations[from];
  const target = destinations[to];
  const editorial = source === "/admin" || target === "/admin";

  if (!source || !target || source === target || editorial) {
    return;
  }

  return Math.min(to, sections.length) < Math.min(from, sections.length)
    ? -distance
    : distance;
}

export function sectionLink(path: string) {
  const destination = destinations[sectionOrder(path)];
  const href = path === "/busca" ? path : destination;

  if (href && href !== "/") {
    return { href, label: sectionNames[href] };
  }
}
