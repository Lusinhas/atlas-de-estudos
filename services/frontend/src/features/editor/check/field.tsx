import { useId } from "react";
import { Problem } from "~/features/editor/controls";
import { type CheckDraft, checkDraft, letters } from "./values";

interface Props {
  value: unknown;
  problem?: string;
}

export function CheckField({ value, problem }: Props) {
  const id = useId();
  const draft = checkDraft(value);

  return (
    <fieldset
      name="check"
      tabIndex={-1}
      className="field wide editor-check"
      aria-describedby={problem ? `${id}-hint ${id}-problem` : `${id}-hint`}
    >
      <legend className="visually-hidden">Pergunta rápida</legend>
      <p className="hint" id={`${id}-hint`}>
        Opcional. Aparece ao fim da teoria e não conta na verificação. Deixe tudo em
        branco para não usar.
      </p>
      <label htmlFor={`${id}-prompt`}>Enunciado</label>
      <textarea
        id={`${id}-prompt`}
        name="check-prompt"
        rows={3}
        maxLength={500}
        defaultValue={draft.prompt}
      />
      <Choices id={id} draft={draft} />
      <label htmlFor={`${id}-explanation`}>Explicação</label>
      <textarea
        id={`${id}-explanation`}
        name="check-explanation"
        rows={3}
        maxLength={1000}
        defaultValue={draft.explanation}
      />
      {problem && <Problem id={`${id}-problem`} message={problem} />}
    </fieldset>
  );
}

function Choices({ id, draft }: { id: string; draft: CheckDraft }) {
  return (
    <ol className="editor-choice-list" aria-label="Alternativas da pergunta rápida">
      {letters.map((letter) => (
        <li className="editor-choice" key={letter}>
          <label className="editor-choice-letter" htmlFor={`${id}-${letter}`}>
            <span className="visually-hidden">Alternativa </span>
            {letter}
          </label>
          <textarea
            id={`${id}-${letter}`}
            name={`check-${letter}`}
            rows={1}
            maxLength={200}
            placeholder="Opcional"
            defaultValue={draft.choices.get(letter)}
          />
          <label className="editor-choice-key">
            <input
              type="radio"
              name="check-answer"
              value={letter}
              defaultChecked={draft.answer === letter}
            />
            <span aria-hidden="true">Correta</span>
            <span className="visually-hidden">Marcar {letter} como correta</span>
          </label>
        </li>
      ))}
    </ol>
  );
}
