import type { Reading } from "~/features/lesson/publication";
import { cite } from "./cite";

export interface Work {
  title: string;
  author?: string;
  href?: string;
  notes: Set<string>;
  places: Set<string>;
}

export function sourceAnchor({ lesson, study }: Reading) {
  const index = lesson.content?.findIndex(
    (block) => block.type === "source" && block.text,
  );

  if (index !== undefined && index >= 0) {
    return `aula-fontes-${index + 1}`;
  }

  return study.guided?.refs?.length ? "fontes-da-aula" : undefined;
}

export function bibliography({ lesson, study }: Reading) {
  const works = new Map<string, Work>();
  let section = lesson.title;

  function register(label: string, url: string | undefined, place: string) {
    const { title, author, note, href } = cite(label, url);
    const key = href ?? label;
    const work = works.get(key) ?? {
      title,
      author,
      href,
      notes: new Set<string>(),
      places: new Set<string>(),
    };

    if (note) {
      work.notes.add(note);
    }

    work.places.add(place);
    works.set(key, work);
  }

  for (const block of lesson.content ?? []) {
    if (block.type === "heading" && block.text) {
      section = block.text;
    }

    if (block.type === "source" && block.text) {
      register(block.text, block.url, section);
    }
  }

  for (const ref of study.guided?.refs ?? []) {
    register(ref.label, ref.url, "Estudo guiado");
  }

  return works;
}
