import { useEffect, useId, useRef } from "react";

interface Decision {
  title: string;
  description: string;
  action: string;
  busy: boolean;
  error: string;
  cancel: () => void;
  confirm: () => void;
}

export function Confirm({
  title,
  description,
  action,
  busy,
  error,
  cancel,
  confirm,
}: Decision) {
  const id = useId();
  const details = useId();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog?.showModal();

    return () => {
      dialog?.close();

      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, []);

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
      <h2 id={id}>{title}</h2>
      <p id={details}>{description}</p>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button type="button" className="button" disabled={busy} onClick={cancel}>
          Cancelar
        </button>
        <button
          type="button"
          className="button nb-remove"
          disabled={busy}
          onClick={confirm}
        >
          {action}
        </button>
      </div>
    </dialog>
  );
}
