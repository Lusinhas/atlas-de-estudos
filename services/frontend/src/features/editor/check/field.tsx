import { useId } from "react";
import { Problem } from "~/features/editor/controls";
import { ContentSection } from "~/features/identity/settings";
import { Choices } from "./choices";
import { checkDraft } from "./values";

interface Props {
  title: string;
  value: unknown;
  problem?: string;
}

export function CheckField({ title, value, problem }: Props) {
  const id = useId();
  const draft = checkDraft(value);
  const description = (
    <span className="editor-check-note" id={`${id}-hint`}>
      {draft.prompt ? (
        <>
          Aparece no fim da teoria e não conta na verificação. Para remover a pergunta,
          deixe os campos em branco.
        </>
      ) : (
        "Se quiser, inclua uma pergunta no fim da teoria. Ela não conta na verificação."
      )}
    </span>
  );

  return (
    <ContentSection rows title={title} description={description}>
      <fieldset
        name="check"
        tabIndex={-1}
        className="editor-fields editor-check"
        aria-describedby={problem ? `${id}-hint ${id}-problem` : `${id}-hint`}
      >
        <legend className="visually-hidden">{title}</legend>
        <div className="field">
          <label htmlFor={`${id}-prompt`}>Enunciado</label>
          <textarea
            id={`${id}-prompt`}
            name="check-prompt"
            rows={2}
            maxLength={500}
            placeholder="O que você quer que o estudante relembre?"
            defaultValue={draft.prompt}
          />
        </div>
        <Choices id={id} draft={draft} />
        <div className="field">
          <label htmlFor={`${id}-explanation`}>Explicação</label>
          <textarea
            id={`${id}-explanation`}
            name="check-explanation"
            rows={2}
            maxLength={1000}
            placeholder="Explique por que a alternativa marcada está correta."
            defaultValue={draft.explanation}
          />
        </div>
        {problem && <Problem id={`${id}-problem`} message={problem} />}
      </fieldset>
    </ContentSection>
  );
}
