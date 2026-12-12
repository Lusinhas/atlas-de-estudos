import type { Example } from "~/features/lesson/publication";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { AnswerKey } from "~/ui/question/marks";
import { Reveal } from "./reveal";

const equation = /^\\[A-Za-z]+|^[\w +*/().^-]+=/u;

export function Resolution({
  example,
  formula,
}: {
  example: Example;
  formula: boolean;
}) {
  return (
    <Reveal open="Ver resolução e resposta" close="Recolher resolução" icon="lesson">
      <div className="st-reasoning">
        <ol className="st-steps">
          {keyed(example.steps).map(({ key, value }) => (
            <li key={key}>
              <Prose
                compact
                text={formula && equation.test(value) ? `\\[${value}\\]` : value}
              />
            </li>
          ))}
        </ol>
        {example.notes?.map((note) => (
          <Prose key={note} text={note} />
        ))}
        <div className="st-answer">
          <AnswerKey title="Resposta" length={example.answer.length}>
            <RichText value={example.answer} />
          </AnswerKey>
        </div>
      </div>
    </Reveal>
  );
}
