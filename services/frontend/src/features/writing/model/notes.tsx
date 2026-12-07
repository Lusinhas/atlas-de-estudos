import { Block, Facts, Jump, Rail } from "~/features/practice/layout";
import type { Model } from "~/features/writing/reader";
import { keyed } from "~/ui/common/keys";
import { AtlasIcon } from "~/ui/elements";
import { webAddress } from "~/ui/practice";

export function Notes({ model: m }: { model: Model }) {
  const comments = m.comments ?? [];

  return (
    <Rail label="Sobre o modelo">
      <Block title="Sobre o modelo">
        <Facts
          items={[
            ["Banca", m.board],
            ["Ano", m.year],
            ["Gênero", m.genre],
            ["Autor", m.author],
            ["Nota", score(m)],
          ]}
        />
      </Block>
      {comments.length > 0 && <Comments comments={comments} />}
      <Sources model={m} />
      <Block title="Próximo passo">
        <Jump href="/redacoes/modelos">Ver outros modelos</Jump>
        <Jump href="/redacoes">Escolher uma proposta</Jump>
      </Block>
    </Rail>
  );
}

function score({ score, maxScore }: Model) {
  if (score == null) {
    return undefined;
  }

  const total = maxScore != null ? ` de ${maxScore.toLocaleString("pt-BR")}` : "";

  return `${score.toLocaleString("pt-BR")}${total}`;
}

function Comments({ comments }: { comments: NonNullable<Model["comments"]> }) {
  return (
    <details open className="pr-block disclosure wr-comments">
      <summary className="pr-block-title">
        <h2>Comentários</h2>
        <span>{comments.length}</span>
        <AtlasIcon name="down" size={16} />
      </summary>
      <div className="disclosure-content">
        <ol>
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

function Sources({ model: m }: { model: Model }) {
  const source = webAddress(m.sourceUrl);
  const criteria = webAddress(m.criteriaUrl);

  if (!source && !criteria) {
    return null;
  }

  return (
    <Block title="Fontes" label="Fontes do modelo">
      {source && (
        <Jump href={source} external label="Abrir texto original (abre em nova aba)">
          Abrir texto original
        </Jump>
      )}
      {criteria && (
        <Jump
          href={criteria}
          external
          label="Ver critérios da banca (abre em nova aba)"
        >
          Ver critérios da banca
        </Jump>
      )}
    </Block>
  );
}
