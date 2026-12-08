import { createContext, useContext } from "react";

export interface Numbered {
  id: string;
  depth: number;
}

export type Numbers = ReadonlyMap<string, number>;

export const NumberContext = createContext<Numbers>(new Map());

export function numbering(entries: readonly Numbered[]): Numbers {
  const top = entries.filter((entry) => entry.depth === 0);

  if (top.length < 2) {
    return new Map();
  }

  return new Map(top.map((entry, index) => [entry.id, index + 1]));
}

export function useNumber(id?: string) {
  const numbers = useContext(NumberContext);

  return id ? numbers.get(id) : undefined;
}
