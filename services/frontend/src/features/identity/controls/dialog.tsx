import { type ReactNode, useEffect, useId, useRef } from "react";

export function Dialog({
  title,
  close,
  busy,
  children,
  glyph,
  focusStep,
  animate,
  finish,
}: {
  title: string;
  close: () => void;
  busy: boolean;
  children: ReactNode;
  glyph: ReactNode;
  focusStep: boolean;
  animate?: boolean;
  finish?: () => void;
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

  useEffect(() => {
    if (!finish || !ref.current) {
      return;
    }

    let cancelled = false;
    const animations = ref.current.getAnimations();
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(
      () => {
        if (!cancelled) {
          finish();
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [finish]);

  return (
    <dialog
      ref={ref}
      className="account-dialog"
      data-motion={animate || undefined}
      data-closing={finish ? true : undefined}
      aria-labelledby={label}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy && !finish) {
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
