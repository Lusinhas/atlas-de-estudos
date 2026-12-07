import { Panel } from "~/features/reading/materials";
import type { Reading } from "~/features/reading/publication";
import { AtlasIcon } from "~/ui/elements";

interface Citation {
  title: string;
  author?: string;
  href?: string;
  notes: Set<string>;
}

export function Sources({ data }: { data: Reading }) {
  const works = bibliography(data);

  return (
    works.size > 0 && (
      <Panel title="Fontes da aula" icon="book" id={sourceAnchor(data)}>
        <ul className="st-bibliography">
          {Array.from(works, ([key, work]) => (
            <li key={key}>
              {work.href ? (
                <a href={work.href} target="_blank" rel="noreferrer">
                  {work.title}
                  <span className="visually-hidden"> (abre em nova aba)</span>
                  <AtlasIcon name="externalFile" size={16} />
                </a>
              ) : (
                <strong>{work.title}</strong>
              )}
              {work.author && <span className="eyebrow">{work.author}</span>}
              {[...work.notes].map((note) => (
                <p key={note}>{note}</p>
              ))}
            </li>
          ))}
        </ul>
      </Panel>
    )
  );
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

function bibliography({ lesson, study }: Reading) {
  const works = new Map<string, Citation>();
  let section = lesson.title;

  function register(label: string, url: string | undefined, context: string) {
    const parts = label.split(/\s+·\s+/);
    const author = parts.length > 1 ? parts.shift() : undefined;
    const note = parts.length > 1 ? parts.pop() : undefined;
    const title = parts.join(" · ");
    const href = url && /^https?:\/\//i.test(url) ? url : undefined;
    const key = href ?? label;
    const work = works.get(key) ?? { title, author, href, notes: new Set<string>() };

    work.notes.add(note || context);
    works.set(key, work);
  }

  for (const block of lesson.content ?? []) {
    if (block.type === "heading" && block.text) {
      section = block.text;
    }

    if (block.type === "source" && block.text) {
      register(block.text, block.url, `Na aula: ${section}`);
    }
  }

  if (study.guided) {
    for (const ref of study.guided.refs ?? []) {
      register(ref.label, ref.url, `Estudo guiado: ${study.guided.title}`);
    }
  }

  return works;
}
