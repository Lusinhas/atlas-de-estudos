import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

type Tone = "success" | "warning" | "danger";

interface StatusProps {
  heading: string;
  tone: Tone;
  actions?: ReactNode;
  children: ReactNode;
}

const marks: Record<Tone, string> = {
  success: "mailed",
  warning: "info",
  danger: "error",
};

export function RecoveryStatus({ heading, tone, actions, children }: StatusProps) {
  return (
    <div className="identity-status identity-step">
      <div
        className={`notice ${tone} recovery-status`}
        role={tone === "success" ? "status" : "alert"}
      >
        <Icon name={marks[tone]} size={16} />
        <div>
          <h2>{heading}</h2>
          <p>{children}</p>
        </div>
      </div>
      {actions && <div className="identity-actions">{actions}</div>}
    </div>
  );
}

export function RecoveryUnavailable() {
  return (
    <RecoveryStatus heading="Recuperação indisponível" tone="warning">
      A recuperação por e-mail não está disponível nesta instalação. Se precisar de
      ajuda, fale com a equipe responsável.
    </RecoveryStatus>
  );
}
