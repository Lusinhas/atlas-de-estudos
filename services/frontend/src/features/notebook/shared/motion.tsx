import {
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";

type Props = {
  open: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
};

export function Fold({ open, id, className, children }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(open);

  if (open && !rendered) {
    setRendered(true);
  }

  useEffect(() => {
    if (open || !panel.current) {
      return;
    }

    return afterTransitions(panel.current, () => setRendered(false));
  }, [open]);

  return (
    <div
      ref={panel}
      id={id}
      className={className ? `nb-fold ${className}` : "nb-fold"}
      data-open={open || undefined}
      inert={!open}
    >
      <div className="nb-fold-body">{rendered && children}</div>
    </div>
  );
}

export function useDialog(
  dismiss: (confirmed: boolean) => void,
  fallbackFocus?: RefObject<HTMLElement | null>,
) {
  const ref = useRef<HTMLDialogElement>(null);
  const settle = useEffectEvent((dialog: HTMLDialogElement) => {
    dismiss(dialog.dataset.closing === "confirmed");
  });

  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;

    if (!dialog) {
      return;
    }

    const closed = () => settle(dialog);
    dialog.addEventListener("close", closed);
    dialog.showModal();

    return () => {
      dialog.removeEventListener("close", closed);
      dialog.close();

      const restore = dialog.dataset.closing !== "confirmed";
      const target =
        restore && trigger instanceof HTMLElement && trigger.isConnected
          ? trigger
          : fallbackFocus?.current;
      target?.focus({ preventScroll: true });
    };
  }, [fallbackFocus]);

  function close(confirmed = false) {
    const dialog = ref.current;

    if (!dialog?.open || dialog.dataset.closing) {
      return;
    }

    dialog.dataset.closing = confirmed ? "confirmed" : "true";
    afterTransitions(dialog, () => dialog.close());
  }

  return { ref, close };
}

export function afterTransitions(element: Element, done: () => void) {
  let active = true;
  const running = element
    .getAnimations()
    .filter((item) => item.effect?.getComputedTiming().endTime !== Infinity);

  void Promise.allSettled(running.map((item) => item.finished)).then(() => {
    if (active) {
      done();
    }
  });

  return () => {
    active = false;
  };
}
