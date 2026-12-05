import type { Token } from "../../../spacing/rust/index.ts";
import { isRaw, pathSeparator } from "../grammar/index.ts";

export function symbol(tokens: Token[], start: number): string {
  const names: string[] = [];
  let cursor = start;

  while (tokens[cursor]) {
    if (isRaw(tokens, cursor + 2)) {
      cursor += 2;
    }

    const { value } = tokens[cursor];
    if (!/^[\p{ID_Start}_][\p{ID_Continue}]*$/u.test(value)) {
      break;
    }

    names.push(value);
    if (/^\p{Lu}/u.test(value) || !pathSeparator(tokens, cursor + 1)) {
      break;
    }

    cursor += 3;
  }

  return names.join("::");
}

export function importSymbol(tokens: Token[], start: number, end: number) {
  let cursor = start + 1;
  if (pathSeparator(tokens, cursor)) {
    cursor += 2;
  }

  const tree = tokens.slice(cursor, end);
  const grouped = tree.some(({ value }) => value === "{" || value === "*");

  return grouped ? "" : symbol(tokens, cursor);
}

export class Occurrences {
  private readonly entries = new Map<string, Set<number>>();
  private readonly forced = new Set<string>();

  add(name: string, index: number) {
    const positions = this.entries.get(name);
    if (positions) {
      positions.add(index);
    } else {
      this.entries.set(name, new Set([index]));
    }
  }

  markRepeated(names: Iterable<string>) {
    for (const name of names) {
      this.forced.add(name);
    }
  }

  *diagnostics() {
    for (const [name, positions] of this.entries) {
      if (positions.size < 2 && !this.forced.has(name)) {
        continue;
      }

      const message = `Importe ${name} no início do módulo e use seu nome direto.`;
      for (const index of positions) {
        yield { index, message };
      }
    }
  }
}
