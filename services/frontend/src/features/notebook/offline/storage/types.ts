import type { Fields } from "~/features/notebook/local/database";
import type { Study } from "~/features/study/reader/publication";

export interface Asset {
  id: string;
  url: string;
  bytes: number;
  alt?: string;
  key?: string;
}

export interface Item {
  id: string;
  title: string;
  bytes: number;
  savedAt: string;
}

export interface Question {
  id: string;
  number: number;
  title: string;
  statement: unknown;
  context?: Fields;
  choices: { letter: string; content: unknown; asset?: Asset }[];
  answer: string;
  assets: Asset[];
  solution?: {
    title?: string;
    steps: unknown;
    parts?: { label?: string; blocks?: unknown; steps?: unknown }[];
    why?: string;
  };
  institution?: { shortName: string };
  exam?: { year: number };
  subject?: { name: string; slug: string };
}

export interface Packet {
  lesson: {
    lesson: {
      id: string;
      title: string;
      content: unknown;
      subtitle?: string;
      readingMinutes?: number;
      courseSlug?: string;
      course?: { title: string };
    };
    assets: Asset[];
    study?: Study;
  };
  questions: Question[];
}

export function media(packet: Packet) {
  const found = new Map<string, Asset>();
  function visit(node: unknown) {
    if (!node || typeof node !== "object") {
      return;
    }

    const value = node as Asset;

    if (
      typeof value.url === "string" &&
      typeof value.id === "string" &&
      /^\/api\/(assets|midias)\//.test(value.url)
    ) {
      found.set(value.id, value);
    }

    for (const child of Object.values(node)) {
      visit(child);
    }
  }

  visit(packet);

  return [...found.values()];
}
