import { useState } from "react";
import { saveReason } from "~/features/notebook/local";
import { reasons } from "~/features/notebook/shared";
import { AtlasIcon, Toast } from "~/ui/elements";

export function Reason({ id }: { id: string }) {
  const [reason, set] = useState("");
  const [notice, show] = useState<{ message: string; tone?: "error" }>();
  const [pending, busy] = useState(false);

  async function save() {
    busy(true);
    show(undefined);

    try {
      await saveReason(id, reason);
      show({ message: "Motivo salvo." });
    } catch {
      show({ message: "Não foi possível salvar o motivo.", tone: "error" });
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
                  show(undefined);
                }}
              />
              {label}
            </label>
          ))}
        </div>
        <div className="pr-reason-save">
          <button
            className="button small"
            type="button"
            disabled={!reason || pending}
            onClick={save}
          >
            <AtlasIcon name="later" size={16} />
            {pending ? "Salvando…" : "Salvar motivo"}
          </button>
          <Toast
            message={notice?.message ?? ""}
            tone={notice?.tone}
            dismiss={() => show(undefined)}
          />
        </div>
      </fieldset>
    </div>
  );
}
