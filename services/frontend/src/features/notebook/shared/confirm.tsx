import { CircleAlert } from "lucide-react";
import { type RefObject, useEffect, useId, useRef } from "react";

interface Decision {
  title: string;
  description: string;
  action: string;
  busy: boolean;
  error: string;
  dismiss: () => void;
  confirm: (() => void) | (() => Promise<boolean>);
  fallbackFocus?: RefObject<HTMLElement | null>;
}

export function Confirm(decision: Decision) {
  const { title, description, action, busy, error, dismiss, confirm, fallbackFocus } =
    decision;
  const id = useId();
  const details = useId();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog?.showModal();

    return () => {
      dialog?.close();

      const restoreTrigger = dialog?.dataset.closing !== "confirmed";
      const target =
        restoreTrigger && trigger instanceof HTMLElement && trigger.isConnected
          ? trigger
          : fallbackFocus?.current;
      target?.focus({ preventScroll: true });
    };
  }, [fallbackFocus]);

  function close(confirmed = false) {
    const dialog = ref.current;

    if (!dialog?.isConnected || dialog.dataset.closing) {
      return;
    }

    dialog.dataset.closing = confirmed ? "confirmed" : "true";
    const animations = dialog.getAnimations({ subtree: true });
    void Promise.allSettled(animations.map((item) => item.finished)).then(() => {
      if (dialog.isConnected && dialog.open) {
        dismiss();
      }
    });
  }

  async function submit() {
    if (!busy && !ref.current?.dataset.closing && (await confirm())) {
      close(true);
    }
  }

  const cancel = () => close();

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
          cancel();
        }
      }}
    >
      <header className="nb-confirm-heading">
        <span>
          <CircleAlert size={20} aria-hidden="true" />
        </span>
        <h2 id={id}>{title}</h2>
      </header>
      <p id={details}>{description}</p>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button type="button" className="button" disabled={busy} onClick={cancel}>
          Cancelar
        </button>
        <button
          type="button"
          className="button primary"
          disabled={busy}
          onClick={() => void submit()}
        >
          {action}
        </button>
      </div>
    </dialog>
  );
}
