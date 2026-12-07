import { External } from "~/features/writing/layout";
import type { Model } from "~/features/writing/reader";
import { keyed } from "~/ui/common/keys";
import { AtlasIcon } from "~/ui/elements";
import { webAddress } from "~/ui/practice";

export function Notes({ model }: { model: Model }) {
  const comments = model.comments ?? [];
  const sourced = !!webAddress(model.sourceUrl) || !!webAddress(model.criteriaUrl);

  return (
    <aside className="stack sticky">
      {comments.length > 0 && <Comments comments={comments} />}
      {sourced && (
        <section className="window wr-links" aria-label="Fontes do modelo">
          <h2 className="window-title">Fontes</h2>
          <External
            href={model.sourceUrl}
            label="Abrir texto original (abre em nova aba)"
            className="list-row"
          >
            Abrir texto original
          </External>
          <External
            href={model.criteriaUrl}
            label="Ver critérios da banca (abre em nova aba)"
            className="list-row"
          >
            Ver critérios da banca
          </External>
        </section>
      )}
    </aside>
  );
}

function Comments({ comments }: { comments: NonNullable<Model["comments"]> }) {
  return (
    <details open className="window disclosure wr-comments">
      <summary className="window-title">
        <span>Comentários</span>
        <span className="tag">{comments.length}</span>
        <span className="button small wr-fold" aria-hidden="true">
          <AtlasIcon name="down" size={16} />
        </span>
      </summary>
      <div className="disclosure-content">
        <ol className="list">
          {keyed(comments).map(({ key, value }) => (
            <li key={key}>
              {(value.foco || value.focus) && (
                <strong>{value.foco ?? value.focus}</strong>
              )}
              <p>{value.texto ?? value.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}
