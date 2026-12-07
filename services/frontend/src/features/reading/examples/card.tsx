import type { Example } from "~/features/reading/publication";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon, Icon, PanelSummary } from "~/ui/elements";

interface Props {
  example: Example;
  changed?: boolean;
  formula?: boolean;
}

const numeral = /^[IVXLCDM]+[.)]\s+/u;

export function ExampleCard({ example, changed = false, formula = false }: Props) {
  const support = example.support?.trim().split(/\r?\n/);
  const enumerated =
    support && support.length > 1 && support.every((line) => numeral.test(line));

  return (
    <div className="st-examplebody" data-changed={changed || undefined}>
      {example.board && <Citation example={example} />}
      {example.support && (
        <blockquote>
          {enumerated ? (
            <ol type="I">
              {keyed(support).map(({ key, value }) => (
                <li key={key}>
                  <Prose compact text={value.replace(numeral, "")} />
                </li>
              ))}
            </ol>
          ) : (
            <RichText value={example.support} />
          )}
        </blockquote>
      )}
      {example.situation && <RichText value={example.situation} />}
      <div className="st-prompt">
        <RichText value={example.prompt} />
      </div>
      {example.method && (
        <aside>
          <h3>
            <AtlasIcon name="compass" size={18} />
            {example.board ? "Ponto de partida" : "Por onde começar"}
          </h3>
          <RichText value={example.method} />
        </aside>
      )}
      <Resolution example={example} formula={formula} />
    </div>
  );
}

function Resolution({ example, formula }: { example: Example; formula: boolean }) {
  return (
    <details className="st-summary disclosure">
      <PanelSummary className="press-feedback">
        <span>Ver resolução e resposta</span>
        <span>Recolher resolução</span>
        <Icon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <div className="st-reasoning">
          <ol className="st-steps">
            {keyed(example.steps).map(({ key, value }) => (
              <li key={key}>
                <Prose
                  compact
                  text={
                    formula && /^\\[A-Za-z]+|^[\w +*/().^-]+=/u.test(value)
                      ? `\\[${value}\\]`
                      : value
                  }
                />
              </li>
            ))}
          </ol>
          {example.notes?.map((note) => (
            <Prose key={note} text={note} />
          ))}
          <div className="st-answer">
            <h3 className="eyebrow">
              <Icon name="correct" size={16} /> Resposta
            </h3>
            <RichText value={example.answer} />
          </div>
        </div>
      </div>
    </details>
  );
}

function Citation({ example }: { example: Example }) {
  const internal = Boolean(example.questionId);
  const source = internal ? `/questoes/${example.questionId}` : example.sourceUrl;
  const caption = internal ? "Questão de origem" : "Questão de origem · PDF da prova";
  const citation = [example.board, example.year, "· Questão", example.number].join(" ");
  const newTab = internal ? "" : " (abre em nova aba)";

  return (
    <a
      className="st-citation"
      href={source}
      aria-label={`${caption}: ${citation}${newTab}`}
      target={internal ? undefined : "_blank"}
      rel="noreferrer"
    >
      <span className="st-glyph">
        <AtlasIcon name="question" size={18} />
      </span>
      <span className="st-citation-text">
        <span className="eyebrow">{caption}</span>
        <strong>{citation}</strong>
      </span>
      <AtlasIcon name={internal ? "arrow" : "externalFile"} size={16} />
    </a>
  );
}
