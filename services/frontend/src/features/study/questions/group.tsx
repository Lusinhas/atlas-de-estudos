import { RichText } from "~/ui/content";
import { type Item, options, type Score } from "./model";

interface Props {
  item: Item;
  number: number;
  answer?: string;
  select: (letter: string) => void;
  disabled: boolean;
  result?: Score["items"][number];
}

export function QuestionGroup({
  item,
  number,
  answer,
  select,
  disabled,
  result,
}: Props) {
  const explanation = result?.explanation;
  return (
    <fieldset disabled={disabled}>
      <legend>Questão {number}</legend>
      <RichText value={item.context} />
      <RichText value={item.prompt ?? item.statement} />
      {options(item).map((choice) => (
        <label key={choice.letter} data-letter={choice.letter}>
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
        <div role="status" data-outcome={result.correct ? "correct" : "review"}>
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
