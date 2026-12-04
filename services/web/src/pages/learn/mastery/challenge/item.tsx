import type { LessonAssessmentDto } from "@atlas/core";
import { type ReactNode, useId } from "react";
import { Inline, Material, SupportingMaterial } from "@/ui/material";
import { ReadingParagraph } from "@/ui/material/enumeration";
import { Choice } from "@/ui/material/enumeration/choice";

type Item = LessonAssessmentDto["items"][number];

export function CheckItem({
  item,
  index,
  busy,
  value,
  select,
}: {
  item: Item;
  index: number;
  busy?: boolean;
  value?: string;
  select(choice: string): void;
}) {
  const prefix = useId();
  const rich = "questionId" in item;
  const choices = rich
    ? item.choices.map(
        (choice) =>
          [
            choice.letter,
            <Choice key={choice.letter} choice={choice} assets={item.assets} />,
          ] as const,
      )
    : item.choices.map(
        (text, at) =>
          [
            String.fromCharCode(65 + at),
            <Inline key={String.fromCharCode(65 + at)} text={text} />,
          ] as const,
      );

  return (
    <fieldset className="masteryItem" disabled={busy}>
      <legend tabIndex={-1}>Questão {index + 1} de 3</legend>
      {rich ? (
        <>
          {Boolean(item.context?.length) && (
            <SupportingMaterial blocks={item.context ?? []} assets={item.assets} />
          )}
          <Material blocks={item.statement} assets={item.assets} />
        </>
      ) : (
        <ReadingParagraph className="masteryPrompt" text={item.prompt} />
      )}
      <div className="masteryChoices">
        {choices.map(([letter, content]) => (
          <Option
            key={letter}
            id={prefix}
            letter={letter}
            active={value === letter}
            select={select}
          >
            {content}
          </Option>
        ))}
      </div>
    </fieldset>
  );
}

function Option({
  id,
  letter,
  active,
  select,
  children,
}: {
  id: string;
  letter: string;
  active: boolean;
  select(choice: string): void;
  children: ReactNode;
}) {
  const name = `${id}-${letter}`;

  return (
    <div className="masteryChoice" data-selected={active || undefined}>
      <input
        id={name}
        type="radio"
        name={id}
        value={letter}
        checked={active}
        aria-labelledby={`${name}-label ${name}-content`}
        onChange={() => select(letter)}
      />
      <label id={`${name}-label`} htmlFor={name}>
        {letter}
      </label>
      <div id={`${name}-content`}>{children}</div>
    </div>
  );
}
