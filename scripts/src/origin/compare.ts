import type { Document } from "./repository";

const windowSize = 80;

function* fingerprints(body: string) {
  const words = body.match(/[\p{L}_$][\p{L}\p{N}_$-]*|\d+(?:\.\d+)?|[^\s]/gu) ?? [];
  const text = words.join("\u001f");
  let start = 0;
  let end = 0;

  for (let i = 0; i < words.length; i++) {
    const first = i + 1 - windowSize;
    end += words[i].length;
    if (first >= 0) {
      yield Bun.hash(text.slice(start, end));
      start += words[first].length + 1;
    }

    end++;
  }
}

export class Comparison {
  private readonly candidates = new Map<bigint, Set<string>>();
  private readonly matches = new Map<string, Set<string>>();

  constructor(current: Document[]) {
    for (const { path, body } of current) {
      for (const hash of fingerprints(body)) {
        const paths = this.candidates.get(hash) ?? new Set();

        paths.add(path);
        this.candidates.set(hash, paths);
      }
    }
  }

  inspect(reference: Document) {
    for (const hash of fingerprints(reference.body)) {
      const paths = this.candidates.get(hash);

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
