import type { Choice, Question } from "~/features/practice/question/reader";
import { Reading } from "~/features/practice/ui/layout/blocks";
import { propositions, sum } from "./grading";

export function Alternatives({
  choices,
  selected,
  onChange,
  keys,
}: {
  choices: Choice[];
  selected: string;
  onChange: (v: string) => void;
  keys?: string[];
}) {
  return (
    <fieldset className="pr-options">
      <legend>Escolha uma alternativa</legend>
      {choices.map((c) => (
        <label key={c.letter} className="pr-choice">
          <input
            type="radio"
            name="alternativa"
            value={c.letter}
            checked={c.letter === selected}
            onChange={() => onChange(c.letter)}
          />
          <strong>{c.letter}</strong>
          <div>
            <Reading blocks={c.content} />
            {c.asset?.url && !c.content.some((b) => b.type === "figure") && (
              <img src={c.asset.url} alt={c.asset.alt ?? ""} />
            )}
          </div>
          {keys &&
            (keys.includes(c.letter.toUpperCase())
              ? "Gabarito"
              : selected === c.letter
                ? "Sua resposta"
                : "")}
        </label>
      ))}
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
    <>
      <fieldset className="pr-options pr-sum">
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
        Sua seleção{" "}
        <output aria-label="Sua seleção">
          {selected.length > 1 && `${selected.join(" + ")} = `}
          <strong>
            {selected.length ? String(sum(selected)).padStart(2, "0") : "0"}
          </strong>
        </output>
      </div>
    </>
  );
}
