import { type RefObject, useId } from "react";
import { useDialog } from "./motion";

interface Decision {
  title: string;
  description: string;
  action: string;
  busy: boolean;
  error: string;
  dismiss: (confirmed: boolean) => void;
  confirm: (() => void) | (() => Promise<boolean>);
  fallbackFocus?: RefObject<HTMLElement | null>;
}

export function Confirm(decision: Decision) {
  const { title, description, action, busy, error, confirm } = decision;
  const id = useId();
  const details = useId();
  const { ref, close } = useDialog(decision.dismiss, decision.fallbackFocus);

  async function submit() {
    if (!busy && !ref.current?.dataset.closing && (await confirm())) {
      close(true);
    }
  }

  return (
    <dialog
      ref={ref}
      className="nb-confirm"
      role="alertdialog"
      aria-labelledby={id}
      aria-describedby={details}
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          close();
        }
      }}
    >
      <h2 id={id}>{title}</h2>
      <p id={details}>{description}</p>
      {error && (
        <p role="alert" className="notice danger">
          {error}
        </p>
      )}
      <div className="dialog-actions">
        <button
          type="button"
          className="button"
          disabled={busy}
          onClick={() => close()}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="button danger"
          disabled={busy}
          onClick={() => void submit()}
        >
          {action}
        </button>
      </div>
    </dialog>
  );
}
