import { type ReactNode, useEffect, useId, useRef } from "react";

export function Dialog({
  title,
  close,
  busy,
  children,
  glyph,
  focusStep,
  animate,
}: {
  title: string;
  close: () => void;
  busy: boolean;
  children: ReactNode;
  glyph: ReactNode;
  focusStep: boolean;
  animate?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const label = useId();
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

  useEffect(() => {
    if (focusStep) {
      heading.current?.focus();
    }
  }, [focusStep]);

  return (
    <dialog
      ref={ref}
      className="account-dialog"
      data-enter={animate || undefined}
      aria-labelledby={label}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) {
          close();
        }
      }}
    >
      <header className="account-dialog-heading">
        <span className="account-glyph">{glyph}</span>
        <h2 id={label} ref={heading} tabIndex={-1}>
          {title}
        </h2>
      </header>
      {children}
    </dialog>
  );
}
