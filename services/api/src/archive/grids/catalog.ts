import catalog from "../../../resources/grids.json";

interface Option {
  digest: string;
  rows: string[][];
}

export interface Range {
  start: number;
  count: number;
  digest: string;
  replacement: unknown[];
}

export interface Grid {
  headers: string[];
  caption?: string;
  options: Record<string, Option>;
  header?: Range;
  passages?: Range[];
}

const grids: Record<string, Grid> = catalog;

export function printedGrid(source: unknown) {
  if (typeof source === "string" && Object.hasOwn(grids, source)) {
    return grids[source];
  }

  return undefined;
}
