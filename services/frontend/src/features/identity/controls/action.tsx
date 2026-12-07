import type { ReactNode } from "react";
import { Toast, usePress } from "~/ui/elements";

import { type Perform, useSubmission } from "./submission";

type Variant = "primary" | "secondary" | "danger";

interface ActionProps {
  label: ReactNode;
  perform: Perform;
  cancel?: () => void;
  submitDisabled?: boolean;
  variant?: Variant;
  className?: string;
  onBusy?: (busy: boolean) => void;
  children?: ReactNode;
}

const buttons: Record<Variant, string> = {
  primary: "button primary",
  secondary: "button",
  danger: "button danger",
};

export function Action({
  label,
  perform,
  onBusy,
  cancel,
  submitDisabled = false,
  variant = "primary",
  className = "editor-form",
  children,
}: ActionProps) {
  const press = variant === "primary";
  const control = usePress<HTMLButtonElement>(press);
  const { ready, busy, notice, commit, clear } = useSubmission(
    perform,
    submitDisabled,
    onBusy,
  );
  const send = (
    <button
      ref={control}
      type="submit"
      data-press={press || undefined}
      data-busy={busy || undefined}
      className={buttons[variant]}
      disabled={submitDisabled || !ready || busy}
    >
      <span className="action-label">{label}</span>
      {busy && <span className="action-busy">Aguarde…</span>}
    </button>
  );

  return (
    <form
      method="post"
      onSubmit={commit}
      onChange={notice?.tone === "success" ? clear : undefined}
      className={className}
      aria-busy={busy}
    >
      {children}
      {cancel ? (
        <div className="identity-actions">
          <button className="button" type="button" disabled={busy} onClick={cancel}>
            Cancelar
          </button>
          {send}
        </div>
      ) : (
        send
      )}
      <Toast message={notice?.message ?? ""} tone={notice?.tone} dismiss={clear} />
    </form>
  );
}
