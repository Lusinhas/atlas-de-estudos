import { Compass } from "lucide-react";
import type { Example } from "~/features/reading/publication";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon, FoldArrow, Icon, PanelSummary } from "~/ui/elements";

interface Props {
  example: Example;
  changed?: boolean;
  formula?: boolean;
}

export function ExampleCard({ example, changed = false, formula = false }: Props) {
  const support = example.support?.trim().split(/\r?\n/);
  const enumerated =
    support &&
    support.length > 1 &&
    support.every((line) => /^[IVXLCDM]+[.)]\s+/u.test(line));

  return (
    <div className={changed ? "st-examplebody st-change" : "st-examplebody"}>
      {example.board && <Citation example={example} />}
      {example.support && (
        <blockquote>
          {enumerated ? (
            <ol type="I">
              {keyed(support).map(({ key, value }) => (
                <li key={key}>
                  <Prose compact text={value.replace(/^[IVXLCDM]+[.)]\s+/u, "")} />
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
            <Compass size={30} strokeWidth={1.7} aria-hidden="true" />
            {example.board ? "Ponto de partida" : "Por onde começar"}
          </h3>
          <RichText value={example.method} />
        </aside>
      )}
      <details className="st-summary disclosure">
        <PanelSummary className="press-feedback">
          <span>Ver resolução e resposta</span>
          <span>Recolher resolução</span>
          <FoldArrow />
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
              <h3>
                <Icon name="correct" size={17} /> Resposta
              </h3>
              <RichText value={example.answer} />
            </div>
          </div>
        </div>
      </details>
    </div>
  );
}

function Citation({ example }: { example: Example }) {
  const source = example.questionId
    ? `/questoes/${example.questionId}`
    : example.sourceUrl;

  const caption = example.questionId
    ? "Questão de origem"
    : "Questão de origem · PDF da prova";
  const citation = [example.board, example.year, "· Questão", example.number].join(" ");
  const newTab = example.questionId ? "" : " (abre em nova aba)";

  return (
    <a
      className="st-btn"
      href={source}
      aria-label={`${caption}: ${citation}${newTab}`}
      target={example.questionId ? undefined : "_blank"}
      rel="noreferrer"
    >
      <span className="st-book">
        <AtlasIcon name="question" size={18} />
      </span>
      <span className="st-citation-text">
        <small>{caption}</small>
        <strong>{citation}</strong>
      </span>
      <AtlasIcon name="arrow" size={16} />
    </a>
  );
}
