import type { CSSProperties } from "react";

export function menuId(id: string, facet: string) {
  return `${id}-${facet}`;
}

export function sheetId(id: string) {
  return `${id}-filtros`;
}

export function anchor(name: string) {
  return { "--anchor": `--${name}` } as CSSProperties;
}
