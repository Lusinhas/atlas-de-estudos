import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Toast, usePress } from "~/ui/elements";

export function Action({
  label,
  perform,
  onBusy,
  cancel,
  submitDisabled = false,
  variant = "primary",
  children,
}: {
  label: ReactNode;
  perform: (data: FormData, signal: AbortSignal) => Promise<void> | Promise<string>;
  cancel?: () => void;
  submitDisabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
  onBusy?: (busy: boolean) => void;
  children?: ReactNode;
}) {
  const press = variant === "primary";
  const control = usePress<HTMLButtonElement>(press);
  const active = useRef<AbortController | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{
    message: string;
    tone: "error" | "success";
  }>();
  useEffect(() => {
    setReady(true);
    return () => active.current?.abort();
  }, []);

  async function commit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitDisabled || active.current) {
      return;
    }

    const data = new FormData(event.currentTarget);
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    onBusy?.(true);
    setNotice(undefined);

    try {
      const message = await perform(data, controller.signal);
      if (message && !controller.signal.aborted) {
        setNotice({ message, tone: "success" });
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        const message =
          cause instanceof Error
            ? cause.message
            : "Não foi possível confirmar esta ação.";
        setNotice({ message, tone: "error" });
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
      ref={control}
      type="submit"
      data-press={press || undefined}
      className={`button ${variant === "danger" ? "account-danger" : variant}`}
      disabled={submitDisabled || !ready || busy}
    >
      {busy ? "Aguarde…" : label}
    </button>
  );

  return (
    <form
      method="post"
      onSubmit={commit}
      onChange={notice?.tone === "success" ? () => setNotice(undefined) : undefined}
      className="editor-form"
      aria-busy={busy}
    >
      {children}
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
      <Toast
        message={notice?.message ?? ""}
        tone={notice?.tone}
        dismiss={() => setNotice(undefined)}
      />
    </form>
  );
}
