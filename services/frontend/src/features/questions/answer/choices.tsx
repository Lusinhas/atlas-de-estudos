import type { Choice, Question } from "~/features/questions/reader";
import { Icon } from "~/ui/elements";
import { Reading } from "~/ui/practice/layout/blocks";
import { propositions, sum } from "./grading";

export function Alternatives({
  choices,
  selected,
  onChange,
  keys,
  incorrect,
  feedbackKey,
}: {
  choices: Choice[];
  selected: string;
  onChange: (v: string) => void;
  keys?: string[];
  incorrect?: string;
  feedbackKey?: string;
}) {
  return (
    <fieldset className="pr-options pr-alternatives">
      <legend>Escolha uma alternativa</legend>
      {choices.map((choice) => {
        const letter = choice.letter;
        const key = keys?.includes(letter.toUpperCase());
        const grade = key ? "true" : letter === incorrect ? "false" : undefined;

        return (
          <label key={letter} className="pr-choice" data-grade={grade}>
            <input
              type="radio"
              name="alternativa"
              value={letter}
              checked={letter === selected}
              onChange={() => onChange(letter)}
            />
            <strong>{letter}</strong>
            <div>
              <Reading blocks={choice.content} />
              {choice.asset?.url &&
                !choice.content.some((b) => b.type === "figure") && (
                  <img src={choice.asset.url} alt={choice.asset.alt ?? ""} />
                )}
            </div>
            {grade && (
              <span className="pr-choice-key" key={feedbackKey}>
                <Icon name={key ? "check" : "close"} size={16} />
                {key && <span>Gabarito</span>}
              </span>
            )}
          </label>
        );
      })}
    </fieldset>
  );
}

export function SumChoices({
  question,
  selected,
  change,
}: {
  question: Question;
  selected: string[];
  change: (v: string[]) => void;
}) {
  return (
    <div className="pr-sum">
      <fieldset className="pr-options">
        <legend>Selecione as proposições corretas</legend>
        {propositions(question).map((item) => (
          <label key={item.label} className="pr-choice">
            <input
              type="checkbox"
              checked={selected.includes(item.label)}
              onChange={(e) =>
                change(
                  e.target.checked
                    ? [...selected, item.label].sort()
                    : selected.filter((v) => v !== item.label),
                )
              }
            />
            <strong>{item.label}</strong>
            <Reading blocks={item.blocks} />
          </label>
        ))}
      </fieldset>
      <div className="pr-selection">
        <b>Sua seleção</b>
        <output aria-label="Sua seleção">
          {selected.length > 1 && `${selected.join(" + ")} = `}
          <strong>
            {selected.length ? String(sum(selected)).padStart(2, "0") : "0"}
          </strong>
        </output>
      </div>
    </div>
  );
}
