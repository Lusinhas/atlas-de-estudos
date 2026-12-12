import { useEffect, useRef } from "react";
import { Icon } from "~/ui/elements";
import { afterMotion } from "~/ui/motion";

interface ConfirmProps {
  open: boolean;
  answered: number;
  total: number;
  cancel: () => void;
  confirm: () => void;
}

export function Confirm({ open, answered, total, cancel, confirm }: ConfirmProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;

    if (open && node && !node.open) {
      node.removeAttribute("data-closing");
      node.showModal();
    }

    if (!open && node?.open) {
      return close(node);
    }
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className="sim-confirm"
      aria-labelledby="entrega-titulo"
      aria-describedby="entrega-texto"
      onCancel={(event) => {
        event.preventDefault();
        cancel();
      }}
    >
      <h2 id="entrega-titulo">Entregar o simulado?</h2>
      <div className="sim-tally" aria-hidden="true">
        <span>
          <Icon name="done" size={18} />
          Respondidas<strong>{answered}</strong>
        </span>
        <span>
          <Icon name="untimed" size={18} />
          Em branco<strong>{total - answered}</strong>
        </span>
      </div>
      <p id="entrega-texto">{message(answered, total)}</p>
      <div className="dialog-actions">
        <button type="button" className="button" onClick={cancel}>
          Continuar respondendo
        </button>
        <button type="button" className="button primary" onClick={confirm}>
          Entregar e corrigir
        </button>
      </div>
    </dialog>
  );
}

function close(node: HTMLDialogElement) {
  node.setAttribute("data-closing", "");

  return afterMotion(node, () => {
    node.close();
    node.removeAttribute("data-closing");
  });
}

export function message(answered: number, total: number) {
  const blank = total - answered;

  if (!blank) {
    const all = total === 1 ? "a questão" : `todas as ${total} questões`;

    return `Você respondeu ${all}. Depois da entrega, as respostas ficam fixas.`;
  }

  const omitted =
    blank === 1
      ? "A questão em branco conta como omitida."
      : `As ${blank} questões em branco contam como omitidas.`;

  const noun = total === 1 ? "questão" : "questões";

  return `Você respondeu ${answered} de ${total} ${noun}. ${omitted}`;
}
