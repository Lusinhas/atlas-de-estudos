import type { ReactNode, Ref } from "react";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";
import { Response, type Result } from "./marks";
import { type Item, options, padded } from "./model";
import { Option } from "./option";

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

  return (
    <div className="st-qsheet" data-grade={result ? String(result.correct) : undefined}>
      <fieldset className="st-qsheet-set" disabled={props.disabled}>
        <Head {...props} />
        {!!item.context && (
          <div className="st-qsheet-context">
            <RichText value={item.context} />
          </div>
        )}
        <div className="st-qsheet-body">
          <RichText value={item.prompt ?? item.statement} />
        </div>
        <div className="st-options option-set">
          {options(item).map((choice) => (
            <Option
              key={choice.letter}
              choice={choice}
              name={item.id}
              answer={answer}
              result={result}
              select={props.select}
            />
          ))}
        </div>
        {result && <Response result={result} answer={answer} />}
      </fieldset>
      {props.children}
    </div>
  );
}

function Head(props: Props) {
  const { result, legend, title } = props;

  return (
    <legend ref={legend} tabIndex={legend ? -1 : undefined} className="st-qsheet-head">
      {title ? <Title {...props} /> : <Place {...props} />}
      {result && (
        <span className="st-qsheet-status">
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
      <span className="st-qsheet-title">
        {title}
        {result ? <span className="visually-hidden">, </span> : null}
      </span>
      {!result && note && <span className="st-qsheet-note">{note}</span>}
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
      <span className="st-qsheet-number" aria-hidden="true">
        <span>Questão</span> <b>{padded(number)}</b>
        {total ? <span> de {padded(total)}</span> : null}
      </span>
    </>
  );
}
