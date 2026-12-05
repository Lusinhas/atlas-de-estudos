import type { LessonAssessmentDto } from "@atlas/core";
import { useId } from "react";

import { Icon } from "@/ui";
import { Inline, Material, SupportingMaterial } from "@/ui/material";
import { ReadingParagraph } from "@/ui/material/enumeration";
import { Choice } from "@/ui/material/enumeration/choice";
import { ChoiceRow } from "../../../practice/evaluation";

type Item = LessonAssessmentDto["items"][number];
interface Props {
  item: Item;
  index: number;
  total: number;
  value?: string;
  busy: boolean;
  select(value: string): void;
}

export function TrainingCard({ item, index, total, value, busy, select }: Props) {
  const id = useId();
  const rich = "questionId" in item;
  const options = rich
    ? item.choices.map((choice) => ({
        letter: choice.letter,
        content: <Choice choice={choice} assets={item.assets} />,
      }))
    : item.choices.map((text, at) => ({
        letter: String.fromCharCode(65 + at),
        content: <Inline text={text} />,
      }));

  return (
    <article className="trainingCard attemptForm" aria-labelledby={id}>
      <header className="trainingItemHead">
        <Icon name="question" size={18} />
        <h2 id={id}>
          Questão {index + 1} <span>de {total}</span>
        </h2>
      </header>
      {rich && Boolean(item.context?.length) && (
        <SupportingMaterial blocks={item.context ?? []} assets={item.assets} />
      )}
      <div className="exerciseStatement">
        {rich ? (
          <Material blocks={item.statement} assets={item.assets} support />
        ) : (
          <ReadingParagraph text={item.prompt} />
        )}
      </div>
      <fieldset className="choices" disabled={busy}>
        <legend>Escolha uma alternativa</legend>
        {options.map(({ letter, content }) => (
          <ChoiceRow
            key={letter}
            name={id}
            letter={letter}
            selected={letter === value}
            choose={select}
          >
            {content}
          </ChoiceRow>
        ))}
      </fieldset>
    </article>
  );
}
