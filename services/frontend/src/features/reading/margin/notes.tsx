import type { Lesson } from "~/features/reading/publication";
import { type Cited, cite } from "./cite";

export type Margin = Map<string, Cited[]>;

export function marginNotes({ content = [] }: Lesson): Margin {
  const notes: Margin = new Map();
  let chapter = "abertura";

  for (const [index, block] of content.entries()) {
    if (block.type === "heading") {
      chapter = block.id ?? `secao-${index}`;
    }

    if (block.type === "source" && block.text) {
      notes.set(chapter, [...(notes.get(chapter) ?? []), cite(block.text, block.url)]);
    }
  }

  return notes;
}

export function MarginNotes({ notes }: { notes?: Cited[] }) {
  if (!notes?.length) {
    return null;
  }

  return (
    <aside className="st-margin" aria-label="Fontes desta seção">
      {notes.map((note) => (
        <p className="st-margin-note" key={`${note.title}:${note.href ?? ""}`}>
          <span className="st-margin-label">Fonte</span>
          {note.href ? (
            <a href={note.href} target="_blank" rel="noreferrer">
              {note.title}
              <span className="visually-hidden"> (abre em nova aba)</span>
            </a>
          ) : (
            <strong>{note.title}</strong>
          )}
          {note.author && <small>{note.author}</small>}
        </p>
      ))}
    </aside>
  );
}
