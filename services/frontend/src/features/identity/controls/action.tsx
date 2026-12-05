import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";

export function Action({
  label,
  perform,
  onBusy,
  cancel,
  variant = "primary",
  children,
}: {
  label: ReactNode;
  perform: (data: FormData, signal: AbortSignal) => Promise<void>;
  cancel?: () => void;
  variant?: "primary" | "secondary" | "danger";
  onBusy?: (busy: boolean) => void;
  children?: ReactNode;
}) {
  const active = useRef<AbortController | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setReady(true);
    return () => active.current?.abort();
  }, []);

  async function commit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current) {
      return;
    }

    const data = new FormData(event.currentTarget);
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    onBusy?.(true);
    setError("");

    try {
      await perform(data, controller.signal);
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Não foi possível confirmar esta ação.",
        );
      }
    } finally {
      active.current = null;
      onBusy?.(false);
      if (!controller.signal.aborted) {
        setBusy(false);
      }
    }
  }

  const send = (
    <button
      type="submit"
      className={`button ${variant === "danger" ? "account-danger" : variant}`}
      disabled={!ready || busy}
    >
      {busy ? "Aguarde…" : label}
    </button>
  );

  return (
    <form method="post" onSubmit={commit} className="editor-form" aria-busy={busy}>
      {children}
      {error && <p role="alert">{error}</p>}
      {cancel ? (
        <div className="account-dialog-actions">
          <button className="button" type="button" disabled={busy} onClick={cancel}>
            Cancelar
          </button>
          {send}
        </div>
      ) : (
        send
      )}
    </form>
  );
}
