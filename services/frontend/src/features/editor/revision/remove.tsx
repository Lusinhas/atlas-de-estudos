import { useId, useRef } from "react";

export function Remove({
  pending,
  described,
  confirm,
}: {
  pending: boolean;
  described?: string;
  confirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const id = useId();

  function open() {
    dialog.current?.showModal();
    cancel.current?.focus();
  }

  function accept() {
    dialog.current?.close();
    confirm();
  }

  return (
    <>
      <button
        className="button danger"
        type="button"
        disabled={pending}
        aria-haspopup="dialog"
        aria-describedby={described}
        onClick={open}
      >
        Excluir registro
      </button>
      <dialog
        ref={dialog}
        className="editor-remove"
        aria-labelledby={id}
        aria-describedby={`${id}-detail`}
      >
        <h2 id={id}>Excluir este registro?</h2>
        <p id={`${id}-detail`}>
          O registro sai do acervo agora. Esta ação não pode ser desfeita.
        </p>
        <div className="actions">
          <button
            ref={cancel}
            className="button"
            type="button"
            onClick={() => dialog.current?.close()}
          >
            Cancelar
          </button>
          <button className="button danger" type="button" onClick={accept}>
            Excluir registro
          </button>
        </div>
      </dialog>
    </>
  );
}
