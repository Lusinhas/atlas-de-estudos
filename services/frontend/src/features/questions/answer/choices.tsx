import type { Choice, Question } from "~/features/questions/reader";
import { Reading } from "~/ui/practice";
import { gradeOf, Option, OptionSet } from "~/ui/question";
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
  const marking = { keys, chosen: incorrect, correct: incorrect ? false : undefined };

  return (
    <OptionSet legend="Escolha uma alternativa">
      {choices.map((choice) => (
        <Option
          key={choice.letter}
          letter={choice.letter}
          name="alternativa"
          checked={choice.letter === selected}
          choose={() => onChange(choice.letter)}
          grade={gradeOf(choice.letter, marking)}
        >
          <Content choice={choice} />
        </Option>
      ))}
    </OptionSet>
  );
}

function Content({ choice }: { choice: Choice }) {
  const figure = choice.content.some((block) => block.type === "figure");

  return (
    <>
      <Reading blocks={choice.content} />
      {choice.asset?.url && !figure && (
        <img src={choice.asset.url} alt={choice.asset.alt ?? ""} />
      )}
    </>
  );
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
      <OptionSet legend="Selecione as proposições corretas">
        {propositions(question).map((item) => (
          <Option
            key={item.label}
            letter={item.label}
            kind="checkbox"
            checked={selected.includes(item.label)}
            choose={(checked) => toggle(item.label, checked)}
          >
            <Reading blocks={item.blocks} />
          </Option>
        ))}
      </OptionSet>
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
