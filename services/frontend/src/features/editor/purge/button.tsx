import { useId, useRef } from "react";
import { closeModal, Field } from "~/features/identity/controls";
import { Icon } from "~/ui/elements";
import { summary, usePurge } from "./state";

interface PurgeProps {
  section: string;
  total: number;
  token: string;
}

export function Purge({ section, total, token }: PurgeProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const purge = usePurge(section, token);
  const id = useId();
  const label = `Excluir ${purge.copy.all}`;

  function open() {
    purge.reset();
    dialog.current?.showModal();
    form.current?.querySelector("input")?.focus();
  }

  function close() {
    if (!purge.pending) {
      closeModal(dialog.current);
    }
  }

  return (
    <>
      <button
        className="button danger"
        type="button"
        aria-haspopup="dialog"
        onClick={open}
      >
        <Icon name="trash" size={20} />
        {label}
      </button>
      <dialog
        ref={dialog}
        className="editor-remove editor-purge"
        aria-labelledby={id}
        aria-describedby={`${id}-detail`}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <h2 id={id}>{label}?</h2>
        <p id={`${id}-detail`}>
          {summary(purge.copy, total)} Esta ação não pode ser desfeita.
        </p>
        <form ref={form} className="editor-purge-form" onSubmit={purge.submit}>
          <Field
            label={`Digite ${purge.copy.many} para confirmar`}
            value={purge.typed}
            onChange={(event) => purge.setTyped(event.currentTarget.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
          {purge.failure && (
            <p className="notice danger" role="alert">
              <Icon name="alert" size={16} />
              {purge.failure}
            </p>
          )}
          <div className="dialog-actions">
            <button className="button" type="button" onClick={close}>
              Cancelar
            </button>
            <button
              className="button danger"
              type="submit"
              aria-disabled={!purge.ready || purge.pending || undefined}
              data-busy={purge.pending || undefined}
            >
              {label}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
