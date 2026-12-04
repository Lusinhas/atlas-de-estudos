import { useId } from "react";

interface Props {
  prompt: string;
  choices: readonly string[];
  value: string;
  select(value: string): void;
  disabled?: boolean;
}

export function Choices({ prompt, choices, value, select, disabled }: Props) {
  const name = useId();

  return (
    <fieldset className="pilotChoices" disabled={disabled}>
      <legend>{prompt}</legend>
      {choices.map((choice) => (
        <label key={choice}>
          <input
            type="radio"
            name={name}
            checked={value === choice}
            onChange={() => select(choice)}
          />
          {choice}
        </label>
      ))}
    </fieldset>
  );
}
