import { useEffect, useRef } from "react";
import { Icon } from "./icons";

export function Toast({ message, dismiss }: { message: string; dismiss: () => void }) {
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!message) {
      return;
    }

    const clearRestored = (event: PageTransitionEvent) => {
      if (event.persisted) {
        dismiss();
      }
    };
    window.addEventListener("pageshow", clearRestored);

    return () => window.removeEventListener("pageshow", clearRestored);
  }, [dismiss, message]);

  function close(button: HTMLButtonElement) {
    if (document.activeElement === button && previous.current?.isConnected) {
      previous.current.focus({ preventScroll: true });
    }

    dismiss();
  }

  return (
    <>
      <p
        className="toast-announcement"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {message}
      </p>
      {message && (
        <div className="toast">
          <span className="toast-mark">
            <Icon name="check" size={19} />
          </span>
          <p aria-hidden="true">{message}</p>
          <button
            type="button"
            className="toast-close"
            aria-label="Fechar aviso"
            onFocus={(event) => {
              const from = event.relatedTarget;
              previous.current = from instanceof HTMLElement ? from : null;
            }}
            onClick={(event) => close(event.currentTarget)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                close(event.currentTarget);
              }
            }}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
    </>
  );
}
