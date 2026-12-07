import type { Example } from "~/features/reading/publication";
import { Resolution } from "~/features/reading/solution";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon } from "~/ui/elements";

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
              <AtlasIcon name="compass" size={16} />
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
  const caption = `Questão de origem${source && !internal ? " · PDF da prova" : ""}`;
  const citation = [example.board, example.year, "· Questão", example.number].join(" ");

  return source ? (
    <a
      className="st-row st-step st-citation"
      href={source}
      aria-label={`${caption}: ${citation}${internal ? "" : " (abre em nova aba)"}`}
      target={internal ? undefined : "_blank"}
      rel="noreferrer"
    >
      <Origin caption={caption} citation={citation} />
      <span className="st-cue">
        <AtlasIcon name={internal ? "arrow" : "externalFile"} size={16} />
      </span>
    </a>
  ) : (
    <p className="st-step st-citation" data-static>
      <Origin caption={caption} citation={citation} />
    </p>
  );
}

function Origin({ caption, citation }: { caption: string; citation: string }) {
  return (
    <>
      <span className="st-index" aria-hidden="true">
        <AtlasIcon name="question" size={16} />
      </span>
      <span className="st-text">
        <small>{caption}</small>
        <strong>{citation}</strong>
      </span>
    </>
  );
}
