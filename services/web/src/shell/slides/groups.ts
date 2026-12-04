import type { Group } from "./order";

export function peerGroups(root: Document): Group[] {
  const groups: Group[] = [];

  for (const nav of root.querySelectorAll<HTMLElement>("[data-siblings]")) {
    const type = nav.dataset.siblings;
    const param = type === "reader" ? "modo" : type === "stages" ? "etapa" : null;
    const current =
      nav instanceof HTMLSelectElement
        ? new URL(nav.value, root.baseURI).href
        : nav.querySelector<HTMLAnchorElement>("a[aria-current], a.primary")?.href;
    const fallback = current && new URL(current).searchParams.get("etapa");
    const location: Group["location"] = ({ pathname, search }) => {
      if (type === "sections") {
        return `/${pathname.split("/")[1] ?? ""}`;
      }

      if (param) {
        const value = new URLSearchParams(search).get(param);

        const selection = value ?? (param === "modo" ? "teoria" : (fallback ?? ""));

        return `${pathname}?${selection}`;
      }

      return pathname;
    };
    const paths = destinations(nav).map((href) =>
      location(new URL(href, root.baseURI)),
    );

    groups.push({ surface: type === "reader" ? "reader" : "route", paths, location });
  }

  return groups;
}

function destinations(nav: HTMLElement) {
  if (nav instanceof HTMLSelectElement) {
    return Array.from(nav.options, (option) => option.value);
  }

  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>("a[href]"));
  const current = nav.dataset.reading;

  if (!current) {
    return links.map((link) => link.href);
  }

  return [
    ...links.filter((link) => link.rel === "prev").map((link) => link.href),
    current,
    ...links.filter((link) => link.rel === "next").map((link) => link.href),
  ];
}
