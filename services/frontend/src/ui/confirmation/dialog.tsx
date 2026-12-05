import { useId, useLayoutEffect, useRef } from "react";

import { Icon } from "../symbols";
import { leave } from "./motion";

interface Props {
  title: string;
  description: string;
  action: string;
  respond(accepted: boolean): void;
}

export function ConfirmDialog({ title, description, action, respond }: Props) {
  const element = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const settled = useRef(false);
  const id = useId();

  useLayoutEffect(() => {
    const dialog = element.current;
    dialog?.showModal();
    cancel.current?.focus({ preventScroll: true });

    return () => dialog?.close();
  }, []);

  async function answer(accepted: boolean) {
    if (settled.current) {
      return;
    }

    settled.current = true;
    const dialog = element.current;

    if (!dialog) {
      return;
    }

    await leave(dialog);

    if (!dialog.isConnected || !dialog.open) {
      return;
    }

    dialog.close();
    respond(accepted);
  }

  return (
    <dialog
      ref={element}
      className="confirmDialog"
      role="alertdialog"
      aria-labelledby={id}
      aria-describedby={id + "-detail"}
      onCancel={(event) => {
        event.preventDefault();
        answer(false);
      }}
    >
      <div className="confirmHeading">
        <Icon name="notice" size={24} />
        <h2 id={id}>{title}</h2>
      </div>
      <p id={id + "-detail"}>{description}</p>
      <div className="confirmActions">
        <button
          ref={cancel}
          className="button light"
          type="button"
          onClick={() => answer(false)}
        >
          Cancelar
        </button>
        <button className="button" type="button" onClick={() => answer(true)}>
          {action}
        </button>
      </div>
    </dialog>
  );
}
