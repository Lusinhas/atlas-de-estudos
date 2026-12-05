import type { Document } from "./repository";

const windowSize = 80;

function tokens(body: string) {
  return body.match(/[\p{L}_$][\p{L}\p{N}_$-]*|\d+(?:\.\d+)?|[^\s]/gu) ?? [];
}

function key(sequence: string[], start: number) {
  return Bun.hash(sequence.slice(start, start + windowSize).join("\u001f"));
}

export class Comparison {
  private readonly candidates = new Map<bigint, Set<string>>();
  private readonly matches = new Map<string, Set<string>>();

  constructor(current: Document[]) {
    for (const { path, body } of current) {
      const words = tokens(body);

      for (let i = 0; i + windowSize <= words.length; i++) {
        const hash = key(words, i);
        const paths = this.candidates.get(hash) ?? new Set();

        paths.add(path);
        this.candidates.set(hash, paths);
      }
    }
  }

  inspect(reference: Document) {
    const words = tokens(reference.body);

    for (let i = 0; i + windowSize <= words.length; i++) {
      const paths = this.candidates.get(key(words, i));

      if (!paths) {
        continue;
      }

      for (const path of paths) {
        const sources = this.matches.get(path) ?? new Set();

        sources.add(reference.path);
        this.matches.set(path, sources);
      }
    }
  }

  report() {
    return [...this.matches]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([path, sources]) => `${path} ↔ ${[...sources].join(", ")}`);
  }
}
