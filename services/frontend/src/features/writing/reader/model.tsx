import { AtlasIcon, Icon } from "~/ui/elements";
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
            {m.score != null && (
              <strong>
                Nota {m.score}
                {m.maxScore != null ? ` / ${m.maxScore}` : ""}
              </strong>
            )}
          </header>
          <div className="pr-pad">
            <Reading blocks={m.content} />
          </div>
        </article>
        <aside className="pr-sidebar">
          <details open className="pr-card disclosure" data-panel-colors>
            <summary>
              Comentários
              <span className="pr-comment-arrow" aria-hidden="true">
                <Icon name="down" size={16} />
              </span>
            </summary>
            <div className="disclosure-content">
              <ol>
                {m.comments?.map((c) => (
                  <li key={c.texto ?? c.text}>
                    {(c.foco || c.focus) && <strong>{c.foco ?? c.focus}</strong>}
                    <p>{c.texto ?? c.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </details>
          <section className="pr-card" aria-label="Fontes do modelo">
            <h2>Fontes</h2>
            <div className="pr-pad">
              <ModelSource href={m.sourceUrl} text="Abrir texto original" />
              <ModelSource href={m.criteriaUrl} text="Ver critérios da banca" />
            </div>
          </section>
        </aside>
      </div>
    </Frame>
  );
}

function ModelSource({ href, text }: { href?: string; text: string }) {
  return (
    <Outside href={href} label={`${text} (abre em nova aba)`}>
      <AtlasIcon name="exam" size={16} />
      <span>{text}</span>
      <AtlasIcon name="arrow" size={15} />
    </Outside>
  );
}
