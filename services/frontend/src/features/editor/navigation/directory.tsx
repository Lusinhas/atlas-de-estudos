import type { EditorState } from "~/features/editor/session/state";
import { AtlasIcon } from "~/ui/elements";
import { areas, collections, type Section, sections, tools } from "./sections";

export function EditorDirectory({ state }: { state: EditorState }) {
  const utilities = tools(state);

  return (
    <section className="editor-directory" aria-labelledby="editor-heading">
      <header className="section-head">
        <h2 id="editor-heading">Gestão do acervo</h2>
        <p>
          {collections.length} coleções · {utilities.length} ferramentas
        </p>
      </header>
      <nav aria-label="Áreas administrativas">
        <ul className="editor-collections" aria-label="Coleções editoriais">
          {collections.map((key) => (
            <Entry key={key} section={key} kind="card editor-collection" />
          ))}
        </ul>
        <section className="editor-tools" aria-labelledby="editor-tools-heading">
          <h3 id="editor-tools-heading">Ferramentas do acervo</h3>
          <ul>
            {utilities.map((key) => (
              <Entry key={key} section={key} kind="card editor-tool" />
            ))}
          </ul>
        </section>
      </nav>
    </section>
  );
}

function Entry({ section, kind }: { section: Section; kind: string }) {
  const [title, icon, description] = sections[section];
  const id = `editor-card-${section}`;

  return (
    <li>
      <a
        className={kind}
        href={`/admin/${section}`}
        data-area={areas[section]}
        aria-labelledby={id}
        aria-describedby={`${id}-description`}
      >
        <span className="editor-glyph">
          <AtlasIcon name={icon} size={16} />
        </span>
        <span className="editor-entry">
          <strong id={id}>{title}</strong>
          <small id={`${id}-description`}>{description}</small>
        </span>
        <AtlasIcon name="arrow" size={16} />
      </a>
    </li>
  );
}
