import { useId } from "react";
import type { EditorState } from "~/features/editor/session/state";
import { Icon } from "~/ui/elements";
import { areas, collections, groups, type Section, sections, tools } from "./sections";

const titles: Record<string, string> = {
  Coleções: "Coleções editoriais",
  Ferramentas: "Ferramentas do acervo",
  Administração: "Administração",
};

export function EditorDirectory({ state }: { state: EditorState }) {
  const utilities = tools(state);

  return (
    <section className="board editor-directory" aria-labelledby="editor-heading">
      <header className="board-head">
        <h2 id="editor-heading">Gestão do acervo</h2>
        <p>
          {collections.length} coleções · {utilities.length} ferramentas
        </p>
      </header>
      <nav aria-label="Áreas administrativas">
        {groups(state).map(([label, keys]) => (
          <Group key={label} title={titles[label] ?? label} keys={keys} />
        ))}
      </nav>
    </section>
  );
}

function Group({ title, keys }: { title: string; keys: Section[] }) {
  const id = useId();

  return (
    <div className="editor-group">
      <h3 id={id}>{title}</h3>
      <ul aria-labelledby={id}>
        {keys.map((key) => (
          <Entry key={key} section={key} />
        ))}
      </ul>
    </div>
  );
}

function Entry({ section }: { section: Section }) {
  const [title, icon, description] = sections[section];
  const id = `editor-card-${section}`;

  return (
    <li>
      <a
        className="editor-entry"
        href={`/admin/${section}`}
        data-area={areas[section]}
        aria-labelledby={id}
        aria-describedby={`${id}-description`}
      >
        <span className="editor-glyph">
          <Icon name={icon} size={16} />
        </span>
        <span className="editor-entry-copy">
          <strong id={id}>{title}</strong>
          <small id={`${id}-description`}>{description}</small>
        </span>
        <span className="editor-cue" aria-hidden="true">
          Abrir
          <Icon name="arrow" size={16} />
        </span>
      </a>
    </li>
  );
}
