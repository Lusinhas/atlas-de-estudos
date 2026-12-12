import { type ReactNode, type RefObject, useEffect, useId, useRef } from "react";
import { Icon } from "~/ui/elements";
import { afterMotion, useContentSize } from "~/ui/motion";

interface DialogProps {
  title: string;
  icon: string;
  danger?: boolean;
  close: () => void;
  busy: boolean;
  focusStep: boolean;
  finish?: () => void;
  children: ReactNode;
}

export function Dialog({
  title,
  icon,
  danger,
  close,
  busy,
  focusStep,
  finish,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const label = useId();
  const body = useContentSize<HTMLDivElement>();
  useModal(ref);
  useSettled(ref, finish);

  useEffect(() => {
    if (focusStep) {
      heading.current?.focus({ preventScroll: true });
    }
  }, [focusStep]);

  return (
    <dialog
      ref={ref}
      className="account-dialog"
      data-tone={danger ? "danger" : undefined}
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
        <span className="identity-glyph">
          <Icon name={icon} size={16} />
        </span>
        <h2 id={label} ref={heading} tabIndex={-1}>
          {title}
        </h2>
      </header>
      <div ref={body}>
        <div
          key={focusStep ? "confirmation" : "password"}
          className={focusStep ? "identity-step" : undefined}
        >
          {children}
        </div>
      </div>
    </dialog>
  );
}

function useModal(ref: RefObject<HTMLDialogElement | null>) {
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
  }, [ref]);
}

function useSettled(ref: RefObject<HTMLDialogElement | null>, finish?: () => void) {
  useEffect(() => {
    if (!finish || !ref.current) {
      return;
    }

    return afterMotion(ref.current, finish);
  }, [ref, finish]);
}

export function closeModal(dialog: HTMLDialogElement | null, done?: () => void) {
  if (!dialog?.open || dialog.hasAttribute("data-closing")) {
    return;
  }

  dialog.setAttribute("data-closing", "");
  const cancel = afterMotion(dialog, () => {
    dialog.close();
    dialog.removeAttribute("data-closing");
    done?.();
  });

  return () => {
    cancel();
    dialog.removeAttribute("data-closing");
  };
}
