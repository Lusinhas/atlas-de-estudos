import type { Ref } from "react";
import { RichText } from "~/ui/content";
import { type Item, options, type Score } from "./model";

type Result = Score["items"][number];

interface Props {
  item: Item;
  number: number;
  answer?: string;
  select: (letter: string) => void;
  disabled: boolean;
  result?: Result;
  legend?: Ref<HTMLLegendElement>;
}

export function QuestionGroup({
  item,
  number,
  answer,
  select,
  disabled,
  result,
  legend,
}: Props) {
  const explanation = result?.explanation;

  return (
    <fieldset className="st-question" disabled={disabled}>
      <legend ref={legend} tabIndex={legend ? -1 : undefined}>
        Questão {number}
      </legend>
      <RichText value={item.context} />
      <RichText value={item.prompt ?? item.statement} />
      {options(item).map((choice) => (
        <label
          key={choice.letter}
          data-letter={choice.letter}
          data-correct={grade(choice.letter, answer, result)}
        >
          <input
            type="radio"
            name={item.id}
            value={choice.letter}
            checked={answer === choice.letter}
            onChange={() => select(choice.letter)}
          />
          <RichText value={choice.content} />
          {choice.asset && <RichText value={{ type: "image", asset: choice.asset }} />}
        </label>
      ))}
      {result && (
        <div role="status" data-correct={result.correct}>
          <strong>{result.correct ? "Correta" : "Rever questão"}</strong>
          {result.answer && <p>Gabarito · {result.answer}</p>}
          <RichText
            value={typeof explanation === "string" ? explanation : explanation?.steps}
          />
        </div>
      )}
    </fieldset>
  );
}

function grade(letter: string, answer?: string, result?: Result) {
  if (!result) {
    return undefined;
  }

  if (result.answer?.toUpperCase() === letter.toUpperCase()) {
    return true;
  }

  return letter === answer ? result.correct : undefined;
}
