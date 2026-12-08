import { alternatives, display } from "~/features/editor/fields/blocks";

interface ChoicesProps {
  id: string;
  value: unknown;
  answer: unknown;
}

export function Choices({ id, value, answer }: ChoicesProps) {
  const chosen = display(answer);
  const options = alternatives(value);
  const kept = chosen && !options.has(chosen);

  return (
    <fieldset className="editor-choices" aria-describedby={`${id}-ajuda`}>
      <legend>Alternativas</legend>
      <p className="hint" id={`${id}-ajuda`}>
        Deixe em branco as alternativas que a questão não usa e marque a correta.
      </p>
      <ol className="editor-choice-list">
        {[...options].map(([letter, choice]) => (
          <li className="editor-choice" key={letter}>
            <label className="editor-choice-letter" htmlFor={`${id}-${letter}`}>
              <span className="visually-hidden">Alternativa </span>
              {letter}
            </label>
            <textarea
              id={`${id}-${letter}`}
              name={`choice-${letter}`}
              rows={1}
              placeholder="Opcional"
              defaultValue={display(choice?.content)}
            />
            <label className="editor-choice-key">
              <input
                type="radio"
                name="answer"
                value={letter}
                defaultChecked={chosen === letter}
              />
              <span aria-hidden="true">Correta</span>
              <span className="visually-hidden">Marcar {letter} como correta</span>
            </label>
          </li>
        ))}
      </ol>
      {kept && (
        <label className="editor-choice-none">
          <input type="radio" name="answer" value={chosen} defaultChecked />
          Manter o gabarito importado ({chosen})
        </label>
      )}
      <label className="editor-choice-none">
        <input type="radio" name="answer" value="" defaultChecked={!chosen} />
        Sem gabarito
      </label>
    </fieldset>
  );
}
