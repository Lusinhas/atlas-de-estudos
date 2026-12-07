import { alternatives, display } from "~/features/editor/fields/blocks";

export function Choices({ id, value }: { id: string; value: unknown }) {
  return (
    <fieldset className="editor-choices">
      <legend>Alternativas</legend>
      {[...alternatives(value)].map(([letter, choice]) => (
        <div className="editor-choice" key={letter}>
          <label htmlFor={`${id}-${letter}`}>
            <span className="visually-hidden">Alternativa </span>
            {letter}
          </label>
          <textarea
            id={`${id}-${letter}`}
            name={`choice-${letter}`}
            rows={2}
            defaultValue={display(choice?.content)}
          />
        </div>
      ))}
    </fieldset>
  );
}
