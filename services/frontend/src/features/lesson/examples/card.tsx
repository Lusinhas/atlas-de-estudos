import { useFlat } from "~/features/lesson/boxes";
import type { Example } from "~/features/lesson/publication";
import { Resolution } from "~/features/lesson/solution";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";

interface Props {
  example: Example;
  changed?: boolean;
  formula?: boolean;
}

const numeral = /^[IVXLCDM]+[.)]\s+/u;

export function ExampleCard({ example, changed = false, formula = false }: Props) {
  const body = useFlat() ? "st-examplebody" : "sheet-body st-examplebody";

  return (
    <div className="st-examplecard" data-changed={changed || undefined}>
      <div className={body}>
        {example.support && <Support text={example.support} />}
        {example.situation && <RichText value={example.situation} />}
        <div className="st-prompt">
          <h3>Enunciado</h3>
          <RichText value={example.prompt} />
        </div>
        {example.method && (
          <aside className="st-hint">
            <h3>
              <Icon name="note" size={20} />
              {example.board ? "Ponto de partida" : "Por onde começar"}
            </h3>
            <RichText value={example.method} />
          </aside>
        )}
      </div>
      <Resolution example={example} formula={formula} />
    </div>
  );
}

export function Origin({ example }: { example: Example }) {
  const internal = Boolean(example.questionId);
  const source = internal ? `/questoes/${example.questionId}` : example.sourceUrl;
  const exam = [example.board, example.year].filter(Boolean).join(" ");

  if (!exam) {
    return null;
  }

  return (
    <div className="st-origin">
      <p className="meta">
        <span>
          Baseado em <b className="st-origin-exam">{exam}</b>
        </span>{" "}
        {example.number != null && <span>Questão {example.number}</span>}
      </p>
      {source && <Source href={source} internal={internal} />}
    </div>
  );
}

function Support({ text }: { text: string }) {
  const lines = text.trim().split(/\r?\n/);
  const enumerated = lines.length > 1 && lines.every((line) => numeral.test(line));

  return (
    <blockquote>
      {enumerated ? (
        <ol type="I">
          {keyed(lines).map(({ key, value }) => (
            <li key={key}>
              <Prose compact text={value.replace(numeral, "")} />
            </li>
          ))}
        </ol>
      ) : (
        <RichText value={text} />
      )}
    </blockquote>
  );
}

function Source({ href, internal }: { href: string; internal: boolean }) {
  return internal ? (
    <a className="st-origin-link" href={href}>
      Ver questão original
      <Icon name="arrow" size={16} />
    </a>
  ) : (
    <a className="st-origin-link" href={href} target="_blank" rel="noreferrer">
      Ver prova original
      <span className="visually-hidden"> (PDF, abre em nova aba)</span>
      <Icon name="externalFile" size={16} />
    </a>
  );
}
