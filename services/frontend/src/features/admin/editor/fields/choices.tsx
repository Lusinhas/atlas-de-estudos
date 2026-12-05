import { alternatives, type EditorialRecord, letters } from "../data";

export function ChoiceFields({ record }: { record?: EditorialRecord }) {
  const { values, locked } = alternatives(record);

  return (
    <fieldset className="atlas-admin-form">
      <legend>Alternativas</legend>
      {locked ? (
        <p>
          As alternativas importadas contêm blocos estruturados e serão preservadas.
        </p>
      ) : (
        letters.map((letter) => (
          <label className="field" key={letter}>
            Alternativa {letter}
            <textarea
              name={`choice-${letter}`}
              defaultValue={values.get(letter) ?? ""}
              maxLength={24000}
              rows={2}
            />
          </label>
        ))
      )}
    </fieldset>
  );
}
