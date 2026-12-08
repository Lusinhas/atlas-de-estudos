import type { ReactNode } from "react";
import { PenMark } from "./marks";
import type { Grade } from "./model";

interface SetProps {
  legend?: string;
  shown?: boolean;
  children?: ReactNode;
}

interface OptionProps {
  letter: string;
  name?: string;
  checked: boolean;
  choose: (checked: boolean) => void;
  grade?: Grade;
  kind?: "radio" | "checkbox";
  required?: boolean;
  children?: ReactNode;
}

export function OptionSet({ legend, shown, children }: SetProps) {
  if (!legend) {
    return <div className="question-options">{children}</div>;
  }

  return (
    <fieldset className="question-options">
      <legend className={shown ? "question-legend" : "visually-hidden"}>
        {legend}
      </legend>
      {children}
    </fieldset>
  );
}

export function Option(props: OptionProps) {
  const { letter, grade, kind = "radio" } = props;

  return (
    <label className="question-option" data-grade={grade}>
      <input
        type={kind}
        name={kind === "radio" ? props.name : undefined}
        value={letter}
        checked={props.checked}
        required={props.required}
        onChange={(event) => props.choose(event.target.checked)}
      />
      <strong className="question-bubble">
        {letter}
        {grade === "false" && <PenMark kind="wrong" />}
      </strong>
      <div className="question-text">{props.children}</div>
      {grade === "true" && (
        <span className="question-key">
          <PenMark kind="right" />
          <span>Gabarito</span>
        </span>
      )}
    </label>
  );
}
