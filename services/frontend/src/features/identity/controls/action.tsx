import { type ReactNode, useId, useRef } from "react";
import { Icon, Toast, usePress } from "~/ui/elements";

import { useFieldError } from "./field";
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
  footer?: (actions: ReactNode) => ReactNode;
  children?: ReactNode;
}

interface SubmitProps {
  label: ReactNode;
  variant: Variant;
  busy: boolean;
  disabled: boolean;
}

const buttons: Record<Variant, string> = {
  primary: "button primary",
  secondary: "button",
  danger: "button danger",
};

export function Action(props: ActionProps) {
  const { label, perform, onBusy, cancel, children, variant = "primary" } = props;
  const blocked = props.submitDisabled ?? false;
  const form = useRef<HTMLFormElement>(null);
  const problem = useId();
  const submission = useSubmission(perform, blocked, onBusy);
  const { ready, busy, notice, error, commit, clear } = submission;
  useFieldError(form, problem, error);
  const buttons = (
    <>
      {cancel && (
        <button className="button" type="button" disabled={busy} onClick={cancel}>
          Cancelar
        </button>
      )}
      <Submit
        label={label}
        variant={variant}
        busy={busy}
        disabled={blocked || !ready}
      />
    </>
  );

  return (
    <form
      ref={form}
      method="post"
      onSubmit={commit}
      onChange={notice?.tone === "success" ? clear : undefined}
      className={props.className ?? "field-rows"}
      aria-busy={busy}
    >
      {children}
      {props.footer && error && <Problem id={problem} message={error.message} />}
      {props.footer?.(buttons) ?? <div className="row-actions">{buttons}</div>}
      {!props.footer && error && <Problem id={problem} message={error.message} />}
      <Toast message={notice?.message ?? ""} tone={notice?.tone} dismiss={clear} />
    </form>
  );
}

function Submit({ label, variant, busy, disabled }: SubmitProps) {
  const press = variant === "primary";
  const control = usePress<HTMLButtonElement>(press);

  return (
    <button
      ref={control}
      type="submit"
      data-press={press || undefined}
      data-busy={busy || undefined}
      className={buttons[variant]}
      disabled={disabled}
      aria-disabled={busy || undefined}
    >
      <span className="swap action-swap">
        <span className="action-label" data-hidden={busy || undefined}>
          {label}
        </span>
        <span className="action-busy" data-hidden={busy ? undefined : ""}>
          Aguarde…
        </span>
      </span>
    </button>
  );
}

function Problem({ id, message }: { id: string; message: string }) {
  return (
    <p className="field-error action-error" id={id} aria-hidden="true">
      <Icon name="alert" size={16} />
      {message}
    </p>
  );
}
