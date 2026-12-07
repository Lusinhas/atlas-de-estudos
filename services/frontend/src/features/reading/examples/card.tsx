import type { Example } from "~/features/reading/publication";
import { Resolution } from "~/features/reading/solution";
import { Data } from "~/features/study/layout";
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
  return (
    <div className="st-examplecard" data-changed={changed || undefined}>
      {example.board && <Citation example={example} />}
      <div className="st-examplebody">
        {example.support && <Support text={example.support} />}
        {example.situation && <RichText value={example.situation} />}
        <div className="st-prompt">
          <RichText value={example.prompt} />
        </div>
        {example.method && (
          <aside>
            <h3>
              <Icon name="compass" size={16} />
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

function Citation({ example }: { example: Example }) {
  const internal = Boolean(example.questionId);
  const source = internal ? `/questoes/${example.questionId}` : example.sourceUrl;
  const items: [string, string][] = [
    ["Banca", String(example.board ?? "")],
    ["Ano", String(example.year ?? "")],
    ["Questão", String(example.number ?? "")],
  ];

  return (
    <div className="st-citation">
      <span className="st-index" aria-hidden="true">
        <Icon name="question" size={16} />
      </span>
      <div className="st-citation-copy">
        <small>Questão de origem</small>
        <Data items={items.filter(([, value]) => value)} />
      </div>
      {source && <Source href={source} internal={internal} />}
    </div>
  );
}

function Source({ href, internal }: { href: string; internal: boolean }) {
  return internal ? (
    <a className="button small" href={href}>
      Abrir questão
      <Icon name="arrow" size={16} />
    </a>
  ) : (
    <a className="button small" href={href} target="_blank" rel="noreferrer">
      PDF da prova
      <span className="visually-hidden"> (abre em nova aba)</span>
      <Icon name="externalFile" size={16} />
    </a>
  );
}
