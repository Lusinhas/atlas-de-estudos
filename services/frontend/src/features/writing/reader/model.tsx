import { Icon } from "~/ui/elements";
import { Banner, Frame, Outside, WritingTitle } from "~/ui/practice";
import { Reading } from "~/ui/practice/layout/blocks";
import type { Model } from "./material";

export function ModelPage({ model: m }: { model: Model }) {
  return (
    <Frame label="Modelos de redação" back="/redacoes/modelos">
      <Banner
        compact
        title={m.title}
        description={[m.board, m.year, m.genre, m.author].filter(Boolean).join(" · ")}
      />
      <div className="pr-model-grid">
        <article className="pr-card">
          <header className="pr-model-heading">
            <WritingTitle>Texto do modelo</WritingTitle>
          </header>
          <div className="pr-pad">
            <Reading blocks={m.content} />
          </div>
        </article>
        <aside className="pr-sidebar">
          <details open className="pr-card disclosure">
            <summary>
              Comentários <Icon name="down" size={16} />
            </summary>
            <div className="disclosure-content">
              <ol>
                {m.comments?.map((c) => (
                  <li key={c.texto ?? c.text}>
                    <strong>{c.foco ?? c.focus}</strong>
                    <p>{c.texto ?? c.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </details>
          <section className="pr-card" aria-label="Fontes do modelo">
            <h2>Fontes</h2>
            <div className="pr-pad">
              <Outside href={m.sourceUrl}>
                <Icon name="exam" size={16} />
                Abrir texto original
              </Outside>
              <Outside href={m.criteriaUrl}>
                <Icon name="lesson" size={16} />
                Ver critérios da banca
              </Outside>
            </div>
          </section>
        </aside>
      </div>
    </Frame>
  );
}
