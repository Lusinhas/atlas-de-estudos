import { useId } from "react";
import { Button } from "../../../../ui/styles";
import { causes, type ErrorQuestion } from "../errors/causes";
import { ReviewOffer } from "../review";
import { useClassification } from "./state";

export function ErrorCause({
  expectedOwner,
  ...question
}: ErrorQuestion & { expectedOwner?: string }) {
  const field = useId();
  const { choice, setChoice, saved, notice, busy, persist, clear } = useClassification(
    question,
    expectedOwner,
  );

  return (
    <>
      <form className="atlas-cause" onSubmit={persist}>
        <label className="field" htmlFor={field}>
          Por que você errou?
          <select
            id={field}
            value={choice}
            onChange={(event) => setChoice(event.currentTarget.value)}
          >
            <option value="">Escolha um motivo</option>
            {Object.entries(causes).map(([reason, label]) => (
              <option value={reason} key={reason}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="actions">
          <Button type="submit" disabled={busy || !choice}>
            Salvar motivo
          </Button>
          {saved && (
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => void clear()}
            >
              Remover classificação
            </Button>
          )}
        </div>
        {notice && <p role="status">{notice}</p>}
      </form>
      <ReviewOffer
        id={question.id}
        title={question.title}
        expectedOwner={expectedOwner}
      />
    </>
  );
}
