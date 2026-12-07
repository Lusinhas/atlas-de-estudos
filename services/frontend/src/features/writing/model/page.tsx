import { Masthead, Meta, WritingFrame, webAddress } from "~/features/writing/layout";
import type { Model } from "~/features/writing/reader";
import { Reading } from "~/ui/practice/layout/blocks";
import { Notes } from "./notes";

export function ModelPage({ model: m }: { model: Model }) {
  const annotated =
    !!m.comments?.length || !!webAddress(m.sourceUrl) || !!webAddress(m.criteriaUrl);

  return (
    <WritingFrame label="Modelos de redação" back="/redacoes/modelos">
      <Masthead
        eyebrow="Modelo comentado"
        title={m.title}
        description={m.theme}
        art="models.png"
      >
        <Meta items={[m.board, m.year, m.genre, m.author && `Por ${m.author}`]} />
      </Masthead>
      <div className={annotated ? "split wr-model" : "wr-model"}>
        <article className="window wr-text">
          <header className="window-title">
            <h2>Texto do modelo</h2>
            {m.score != null && <Score score={m.score} max={m.maxScore} />}
          </header>
          <div className="window-body">
            <Reading blocks={m.content} />
          </div>
        </article>
        {annotated && <Notes model={m} />}
      </div>
    </WritingFrame>
  );
}

function Score({ score, max }: { score: number; max?: number | null }) {
  const total = max != null ? ` / ${max.toLocaleString("pt-BR")}` : "";

  return (
    <span className="tag area wr-score">
      Nota {score.toLocaleString("pt-BR")}
      {total}
    </span>
  );
}
