import { useId } from "react";
import { array, firstText, object, type RecordData } from "../data";
import { Material } from "../material";

interface Props {
  item: RecordData;
  selected: string;
  ordinal: number;
  onSelect(choice: string): void;
}

export function Item({ item, selected, ordinal, onSelect }: Props) {
  const id = useId();
  const options = array(item.choices);

  return (
    <fieldset className="study-assessment">
      <legend>{`Questão ${ordinal}`}</legend>
      <Material value={item.context} assets={item.assets} />
      <Material value={item.statement ?? item.prompt} assets={item.assets} />
      {options.map((option, position) => {
        const row = object(option);
        const letter = firstText(row.letter, String.fromCharCode(65 + position));
        const description = `${id}-${position}`;

        return (
          <div className="study-option" key={letter}>
            <label>
              <input
                type="radio"
                name={id}
                aria-label={`Alternativa ${letter}`}
                aria-describedby={description}
                checked={selected === letter}
                onChange={() => onSelect(letter)}
              />
              <strong>{letter}.</strong>
            </label>
            <div id={description}>
              <Material value={row.content ?? option} assets={item.assets} />
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
