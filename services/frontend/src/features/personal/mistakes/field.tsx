import { useId, useState } from "react";

import { useRecord, useVault } from "@/application/data/notebook";
import { ReviewOffer } from "@/features/pilots/revision/catalog";
import { Button } from "@/ui";
import {
  causes,
  classify,
  clearClassification,
  type ErrorQuestion,
  errorId,
  mistake,
} from "./records";

export function ErrorCause({
  expectedOwner,
  ...question
}: ErrorQuestion & { expectedOwner?: string }) {
  const field = useId();
  const profile = useVault();
  const owner = profile.owner ?? "local";
  const record = useRecord("setting", errorId(question.id));
  const existing = mistake(record?.value);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  if (expectedOwner !== undefined && expectedOwner !== owner) {
    return null;
  }

  return (
    <>
      <form
        className="paper"
        key={`${owner}:${existing?.reason ?? ""}`}
        onSubmit={(event) => {
          event.preventDefault();
          const choice = new FormData(event.currentTarget).get("reason");

          if (typeof choice !== "string" || !Object.hasOwn(causes, choice)) {
            return;
          }

          setBusy(true);
          const reason = choice as keyof typeof causes;
          void classify({ ...question, reason }, owner)
            .then(
              () => setNotice("Motivo salvo."),
              () => setNotice("Não foi possível salvar o motivo."),
            )
            .finally(() => setBusy(false));
        }}
      >
        <label className="field" htmlFor={field}>
          Por que você errou?
          <select
            id={field}
            name="reason"
            defaultValue={existing?.reason ?? ""}
            required
          >
            <option value="">Escolha um motivo</option>
            {Object.entries(causes).map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" disabled={busy}>
          Salvar motivo
        </Button>
        {existing && (
          <Button
            type="button"
            variant="light"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              void clearClassification(question.id, owner)
                .then(
                  () => setNotice("Classificação removida."),
                  () => setNotice("Não foi possível remover o motivo."),
                )
                .finally(() => setBusy(false));
            }}
          >
            Remover classificação
          </Button>
        )}
        {notice && <p role="status">{notice}</p>}
      </form>
      {expectedOwner && <ReviewOffer id={question.id} expectedOwner={expectedOwner} />}
    </>
  );
}
