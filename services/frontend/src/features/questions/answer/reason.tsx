import { BookmarkPlus } from "lucide-react";
import { useState } from "react";
import { saveReason } from "~/features/notebook/local";
import { reasons } from "~/features/notebook/shared";

export function Reason({ id }: { id: string }) {
  const [reason, set] = useState("");
  const [message, show] = useState("");
  const [pending, busy] = useState(false);

  async function save() {
    busy(true);
    show("");

    try {
      await saveReason(id, reason);
      show("Motivo salvo.");
    } catch {
      show("Não foi possível salvar o motivo.");
    } finally {
      busy(false);
    }
  }

  return (
    <div className="pr-classification">
      <fieldset className="pr-reason" disabled={pending}>
        <legend>Por que você errou?</legend>
        <div className="pr-reason-choices">
          {Object.entries(reasons).map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name={`reason-${id}`}
                value={value}
                checked={reason === value}
                onChange={() => {
                  set(value);
                  show("");
                }}
              />
              {label}
            </label>
          ))}
        </div>
        <div className="pr-reason-save">
          <button
            className="pr-button"
            type="button"
            disabled={!reason || pending}
            onClick={save}
          >
            <BookmarkPlus size={16} aria-hidden="true" />
            {pending ? "Salvando…" : "Salvar motivo"}
          </button>
          <span role="status">{message}</span>
        </div>
      </fieldset>
    </div>
  );
}
