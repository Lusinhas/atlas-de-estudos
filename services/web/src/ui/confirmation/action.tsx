import { useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ConfirmDialog } from "./dialog";
import { restoreFocus } from "./focus";

interface Props {
  action: string;
  title: string;
  description: string;
  disabled?: boolean;
  className?: string;
  onConfirm(trigger: HTMLButtonElement): void | Promise<void>;
}

export function ConfirmAction({
  action,
  title,
  description,
  disabled,
  className = "button light",
  onConfirm,
}: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [request, select] =
    useState<Pick<Props, "action" | "title" | "description" | "onConfirm">>();
  const [busy, wait] = useState(false);

  async function respond(accepted: boolean) {
    select(undefined);
    const button = trigger.current;
    const region = button?.closest("section");
    button?.focus({ preventScroll: true });

    if (!accepted || !request || !button || disabled || busy) {
      return;
    }

    wait(true);

    try {
      await request.onConfirm(button);
    } finally {
      wait(false);
      requestAnimationFrame(() => restoreFocus(button, region));
    }
  }

  return (
    <>
      <button
        ref={trigger}
        className={className}
        type="button"
        aria-haspopup="dialog"
        disabled={disabled || busy}
        onClick={() => select({ action, title, description, onConfirm })}
      >
        {action}
      </button>
      {request &&
        createPortal(<ConfirmDialog {...request} respond={respond} />, document.body)}
    </>
  );
}
