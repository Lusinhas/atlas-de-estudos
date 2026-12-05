import { useId } from "react";
import { Material } from "../material";
import type { Choice } from "./grading";

interface Props {
  choices: Choice[];
  selected: string;
  disabled: boolean;
  assets: unknown;
  onSelect(choice: string): void;
}

export function Alternatives({ choices, selected, disabled, assets, onSelect }: Props) {
  const prefix = useId();

  return (
    <fieldset disabled={disabled}>
      <legend>Escolha uma alternativa</legend>
      {choices.map(({ key, label, content, asset }, index) => {
        const id = `${prefix}-${index}`;

        return (
          <div className="study-option" key={key}>
            <label>
              <input
                type="radio"
                name="alternativa"
                value={key}
                checked={selected === key}
                aria-label={`Alternativa ${label}`}
                aria-describedby={id}
                onChange={(event) => onSelect(event.target.value)}
              />
              <strong>{label}.</strong>
            </label>
            <div id={id}>
              <Material value={content} assets={assets} />
              {asset ? (
                <Material value={{ type: "figure", asset }} assets={assets} />
              ) : null}
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
