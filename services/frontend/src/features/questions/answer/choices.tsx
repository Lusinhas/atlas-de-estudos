import type { Choice, Question } from "~/features/questions/reader";
import { PenMark, Reading } from "~/ui/practice";
import { propositions, sum } from "./grading";

interface AlternativesProps {
  choices: Choice[];
  selected: string;
  onChange: (value: string) => void;
  keys?: string[];
  incorrect?: string;
}

interface SumProps {
  question: Question;
  selected: string[];
  change: (value: string[]) => void;
}

export function Alternatives(props: AlternativesProps) {
  const { choices, selected, onChange, keys, incorrect } = props;

  return (
    <fieldset className="pr-options option-set">
      <legend className="visually-hidden">Escolha uma alternativa</legend>
      {choices.map((choice) => (
        <Alternative
          key={choice.letter}
          choice={choice}
          checked={choice.letter === selected}
          choose={() => onChange(choice.letter)}
          grade={grade(choice.letter, keys, incorrect)}
        />
      ))}
    </fieldset>
  );
}

function Alternative({
  choice,
  checked,
  choose,
  grade,
}: {
  choice: Choice;
  checked: boolean;
  choose: () => void;
  grade?: "true" | "false";
}) {
  const figure = choice.content.some((block) => block.type === "figure");

  return (
    <label className="pr-option option-box" data-grade={grade}>
      <input
        type="radio"
        name="alternativa"
        value={choice.letter}
        checked={checked}
        onChange={choose}
      />
      <strong className="pr-bubble">
        {choice.letter}
        {grade === "false" && <PenMark kind="wrong" />}
      </strong>
      <div className="pr-option-text">
        <Reading blocks={choice.content} />
        {choice.asset?.url && !figure && (
          <img src={choice.asset.url} alt={choice.asset.alt ?? ""} />
        )}
      </div>
      {grade === "true" && (
        <span className="pr-option-key">
          <PenMark kind="right" />
          <span>Gabarito</span>
        </span>
      )}
    </label>
  );
}

function grade(letter: string, keys?: string[], incorrect?: string) {
  if (keys?.includes(letter.toUpperCase())) {
    return "true";
  }

  return letter === incorrect ? "false" : undefined;
}

export function SumChoices({ question, selected, change }: SumProps) {
  const toggle = (label: string, checked: boolean) =>
    change(
      checked
        ? [...selected, label].sort()
        : selected.filter((value) => value !== label),
    );

  return (
    <div className="pr-sum">
      <fieldset className="pr-options option-set">
        <legend className="visually-hidden">Selecione as proposições corretas</legend>
        {propositions(question).map((item) => (
          <label key={item.label} className="pr-option option-box">
            <input
              type="checkbox"
              checked={selected.includes(item.label)}
              onChange={(event) => toggle(item.label, event.target.checked)}
            />
            <strong className="pr-bubble">{item.label}</strong>
            <Reading blocks={item.blocks} />
          </label>
        ))}
      </fieldset>
      <Selection selected={selected} />
    </div>
  );
}

function Selection({ selected }: { selected: string[] }) {
  return (
    <div className="pr-selection">
      <b>Sua seleção</b>
      <output aria-label="Sua seleção">
        {selected.length > 1 && `${selected.join(" + ")} = `}
        <strong key={selected.join("+")} className="arrive">
          {selected.length ? String(sum(selected)).padStart(2, "0") : "0"}
        </strong>
      </output>
    </div>
  );
}
