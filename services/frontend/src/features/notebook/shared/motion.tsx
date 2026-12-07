import {
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { afterMotion } from "~/ui/motion";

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

    return afterMotion(panel.current, () => setRendered(false));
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
      restore(dialog, trigger, fallbackFocus);
    };
  }, [fallbackFocus]);

  function close(confirmed = false) {
    const dialog = ref.current;

    if (!dialog?.open || dialog.dataset.closing) {
      return;
    }

    dialog.dataset.closing = confirmed ? "confirmed" : "true";
    afterOwnMotion(dialog, () => dialog.close());
  }

  return { ref, close };
}

function afterOwnMotion(element: Element, done: () => void) {
  const running = element
    .getAnimations()
    .filter((item) => item.effect?.getComputedTiming().endTime !== Infinity);

  void Promise.allSettled(running.map((item) => item.finished)).then(done);
}

function restore(
  dialog: HTMLDialogElement,
  trigger: Element | null,
  fallbackFocus?: RefObject<HTMLElement | null>,
) {
  const back = dialog.dataset.closing !== "confirmed";
  const target =
    back && trigger instanceof HTMLElement && trigger.isConnected
      ? trigger
      : fallbackFocus?.current;

  target?.focus({ preventScroll: true });
}
