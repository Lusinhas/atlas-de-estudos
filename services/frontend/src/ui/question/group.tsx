import type { ReactNode, Ref } from "react";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";
import { useAnimatedSize } from "~/ui/motion";
import { QuestionResponse } from "./marks";
import {
  type Answer,
  gradeOf,
  type Item,
  markingOf,
  options,
  type Result,
} from "./model";
import { Option, OptionSet } from "./option";

interface Props {
  item: Item;
  number: number;
  total?: number;
  title?: string;
  note?: string;
  answer?: string;
  select: (letter: string) => void;
  disabled: boolean;
  result?: Result;
  legend?: Ref<HTMLLegendElement>;
  children?: ReactNode;
}

export function QuestionGroup(props: Props) {
  const { item, answer, result } = props;
  const marking = markingOf(answer, result);
  const sheet = useAnimatedSize<HTMLDivElement>(!!result);

  return (
    <div
      ref={sheet}
      className="question-sheet"
      data-grade={result ? String(result.correct) : undefined}
    >
      <fieldset className="question-sheet-set" disabled={props.disabled}>
        <Head {...props} />
        {!!item.context && (
          <div className="question-sheet-context">
            <RichText value={item.context} />
          </div>
        )}
        <div className="question-sheet-body">
          <RichText value={item.prompt ?? item.statement} />
        </div>
        <OptionSet>
          {options(item).map((choice) => (
            <Option
              key={choice.letter}
              letter={choice.letter}
              name={item.id}
              checked={answer === choice.letter}
              choose={() => props.select(choice.letter)}
              grade={gradeOf(choice.letter, marking)}
            >
              <Content choice={choice} />
            </Option>
          ))}
        </OptionSet>
        {result && <QuestionResponse result={result} answer={answer} />}
      </fieldset>
      {props.children}
    </div>
  );
}

function Content({ choice }: { choice: Answer }) {
  return (
    <>
      <RichText value={choice.content} />
      {choice.asset && <RichText value={{ type: "image", asset: choice.asset }} />}
    </>
  );
}

function Head(props: Props) {
  const { result, legend, title } = props;

  return (
    <legend
      ref={legend}
      tabIndex={legend ? -1 : undefined}
      className="question-sheet-head"
    >
      {title ? <Title {...props} /> : <Place {...props} />}
      {result && (
        <span className="question-sheet-status">
          <Icon name={result.correct ? "correct" : "close"} size={16} />
          {result.correct ? "Correta" : "Incorreta"}
        </span>
      )}
    </legend>
  );
}

function Title({ title, note, result }: Props) {
  return (
    <>
      <span className="question-sheet-title">
        {title}
        {result ? <span className="visually-hidden">, </span> : null}
      </span>
      {!result && note && <span className="question-sheet-note">{note}</span>}
    </>
  );
}

function Place({ number, total, result }: Props) {
  const place = total ? `Questão ${number} de ${total}` : `Questão ${number}`;

  return (
    <>
      <span className="visually-hidden">
        {place}
        {result ? ", " : ""}
      </span>
      <span className="question-sheet-number" aria-hidden="true">
        <span>Questão</span> <b>{number}</b>
        {total ? <span> de {total}</span> : null}
      </span>
    </>
  );
}
