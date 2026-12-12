import { Block, type Fact, Facts, Jump, Rail } from "~/features/practice/layout";
import type { Model } from "~/features/writing/reader";
import { keyed } from "~/ui/common/keys";
import { Icon } from "~/ui/elements";
import { webAddress } from "~/ui/practice";

export function Notes({ model: m }: { model: Model }) {
  const comments = m.comments ?? [];
  const facts = details(m);
  const sources = !!(webAddress(m.sourceUrl) || webAddress(m.criteriaUrl));

  if (!facts.length && !comments.length && !sources) {
    return null;
  }

  return (
    <Rail label="Sobre o modelo">
      {facts.length > 0 && (
        <Block title="Sobre o modelo">
          <Facts items={facts} />
        </Block>
      )}
      {comments.length > 0 && <Comments comments={comments} />}
      <Sources model={m} />
    </Rail>
  );
}

function details(m: Model): Fact[] {
  const items: Fact[] = [
    ["Gênero", m.genre],
    ["Autor", m.author],
    ["Nota", score(m)],
  ];

  return items.filter(([, value]) => value || value === 0);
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
      <summary className="sheet-head">
        <h2>Comentários</h2>
        <span className="meta">
          <span>{comments.length}</span>
        </span>
        <Icon name="down" size={16} />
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
