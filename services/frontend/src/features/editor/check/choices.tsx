import { Icon } from "~/ui/elements";
import { useChoices } from "./options";
import { type CheckDraft, letters } from "./values";

interface Props {
  id: string;
  draft: CheckDraft;
}

export function Choices({ id, draft }: Props) {
  const { add, items, list, remove } = useChoices(draft);

  return (
    <div className="editor-check-options">
      <div className="editor-check-heading">
        <strong>Alternativas</strong>
        <span id={`${id}-instructions`}>Use de 2 a 5 e marque a correta.</span>
      </div>
      <ol
        ref={list}
        aria-label="Alternativas da pergunta rápida"
        aria-describedby={`${id}-instructions`}
      >
        {items.map((item, index) => {
          const letter = letters[index];
          const field = `${id}-${letter}`;

          return (
            <li className="editor-option" key={item.key}>
              <label htmlFor={field}>
                <span className="visually-hidden">Alternativa </span>
                {letter}
              </label>
              <textarea
                id={field}
                name={`check-${letter}`}
                rows={1}
                maxLength={200}
                placeholder="Texto da alternativa"
                defaultValue={item.text}
              />
              <label className="editor-key">
                <input
                  type="radio"
                  name="check-answer"
                  value={letter}
                  defaultChecked={item.correct}
                  aria-label={`Marcar ${letter} como correta`}
                />
                <span aria-hidden="true">Correta</span>
              </label>
              {items.length > 2 && (
                <button
                  type="button"
                  className="button quiet square"
                  aria-label={`Remover alternativa ${letter}`}
                  onClick={() => remove(index)}
                >
                  <Icon name="close" size={16} />
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {items.length < letters.length && (
        <button type="button" className="button small quiet" onClick={add}>
          <Icon name="plus" size={16} />
          Adicionar alternativa
        </button>
      )}
    </div>
  );
}
