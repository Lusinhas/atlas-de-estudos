import { type Dispatch, type SetStateAction, useEffect, useRef, useState } from "react";
import { listAttempts, saveReason } from "~/features/notebook/local";
import { reasons } from "~/features/notebook/shared";
import { Icon, Toast } from "~/ui/elements";
import { signedIn } from "~/ui/session";

export function Reason({ id }: { id: string }) {
  const [reason, set] = useState("");
  const [saved, keep] = useSavedReason(id, set);
  const [notice, show] = useState<{ message: string; tone?: "error" }>();
  const [pending, busy] = useState(false);
  const writing = useRef(false);

  async function save() {
    if (writing.current || reason === saved) {
      return;
    }

    writing.current = true;
    busy(true);
    show(undefined);

    try {
      await saveReason(id, reason);
      keep(reason);
      show({ message: "Motivo salvo." });
    } catch {
      show({ message: "Não foi possível salvar o motivo.", tone: "error" });
    } finally {
      writing.current = false;
      busy(false);
    }
  }

  return (
    <div className="pr-classification">
      <fieldset className="pr-reason" aria-busy={pending}>
        <legend>Por que você errou?</legend>
        <div className="pr-reason-choices">
          {Object.entries(reasons).map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name={`reason-${id}`}
                value={value}
                checked={reason === value}
                disabled={pending}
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
            disabled={!reason}
            aria-disabled={pending || reason === saved}
            onClick={save}
          >
            <Icon name="later" size={16} />
            <span key={pending ? "pending" : "idle"} className="arrive">
              {pending ? "Salvando…" : "Salvar motivo"}
            </span>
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

function useSavedReason(id: string, choose: Dispatch<SetStateAction<string>>) {
  const [saved, keep] = useState("");

  useEffect(() => {
    let active = true;

    if (signedIn()) {
      storedReason(id).then((value) => {
        if (active && value) {
          keep(value);
          choose((current) => current || value);
        }
      });
    }

    return () => {
      active = false;
    };
  }, [id, choose]);

  return [saved, keep] as const;
}

async function storedReason(id: string) {
  try {
    const rows = await listAttempts();

    return rows.find((row) => row.questionId === id)?.reason ?? "";
  } catch {
    return "";
  }
}
