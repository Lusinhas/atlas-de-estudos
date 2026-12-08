import type { Example } from "~/features/reading/publication";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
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
          <h3 className="st-label">
            <Icon name="correct" size={16} />
            Resposta
          </h3>
          <RichText value={example.answer} />
        </div>
      </div>
    </Reveal>
  );
}
