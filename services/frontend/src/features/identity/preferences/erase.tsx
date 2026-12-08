import { useId, useRef, useState } from "react";
import { closeModal } from "~/features/identity/controls";
import { Icon } from "~/ui/elements";

interface EraseProps {
  erased: () => void;
}

const failure = "Não foi possível apagar o caderno agora. Tente novamente.";

export function Erase({ erased }: EraseProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const id = useId();

  function open() {
    setProblem("");
    dialog.current?.showModal();
    cancel.current?.focus();
  }

  async function confirm() {
    if (busy) {
      return;
    }

    setBusy(true);
    setProblem("");

    try {
      await erase();
      closeModal(dialog.current);
      erased();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : failure);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="button danger"
        aria-haspopup="dialog"
        onClick={open}
      >
        <Icon name="trash" size={16} />
        Apagar meu caderno
      </button>
      <dialog
        ref={dialog}
        className="account-erase"
        aria-labelledby={id}
        aria-describedby={`${id}-detail`}
        onCancel={(event) => {
          event.preventDefault();
          if (!busy) {
            closeModal(dialog.current);
          }
        }}
      >
        <h2 id={id}>Apagar todo o seu caderno?</h2>
        <p id={`${id}-detail`}>
          As anotações, os registros de estudo, as respostas, as revisões e o caderno de
          erros saem da sua conta em todos os aparelhos. Esta ação não pode ser
          desfeita.
        </p>
        {problem && (
          <p className="notice danger" role="alert">
            <Icon name="alert" size={16} />
            {problem}
          </p>
        )}
        <div className="dialog-actions">
          <button
            ref={cancel}
            type="button"
            className="button"
            disabled={busy}
            onClick={() => closeModal(dialog.current)}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="button danger"
            aria-disabled={busy || undefined}
            data-busy={busy || undefined}
            onClick={confirm}
          >
            Apagar meu caderno
          </button>
        </div>
      </dialog>
    </>
  );
}

async function erase() {
  const response = await fetch("/api/notebook", {
    method: "DELETE",
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "no-referrer",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => undefined);
    const message = body?.error?.message;

    throw new Error(typeof message === "string" && message ? message : failure);
  }
}
