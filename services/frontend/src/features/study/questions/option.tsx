import { RichText } from "~/ui/content";
import { PenMark } from "~/ui/practice";
import type { Result } from "./marks";
import { type Answer, grading } from "./model";

interface Props {
  choice: Answer;
  name: string;
  answer?: string;
  result?: Result;
  select: (letter: string) => void;
}

export function Option({ choice, name, answer, result, select }: Props) {
  const grade = grading(choice.letter, answer, result);
  const key = result?.answer?.toUpperCase() === choice.letter.toUpperCase();

  return (
    <label className="st-option option-box" data-grade={grade}>
      <input
        type="radio"
        name={name}
        value={choice.letter}
        checked={answer === choice.letter}
        onChange={() => select(choice.letter)}
      />
      <strong className="st-bubble">
        {choice.letter}
        {grade === "false" && <PenMark kind="wrong" />}
      </strong>
      <div className="st-option-text">
        <RichText value={choice.content} />
        {choice.asset && <RichText value={{ type: "image", asset: choice.asset }} />}
      </div>
      {key && (
        <span className="st-option-key">
          <PenMark kind="right" />
          <span>Gabarito</span>
        </span>
      )}
    </label>
  );
}
