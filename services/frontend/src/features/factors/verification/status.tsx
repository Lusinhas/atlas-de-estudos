import type { ReactNode } from "react";
import { useSite } from "~/ui/brand";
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
  const done = tone === "success";

  return (
    <div className="identity-status identity-step">
      <div
        className={done ? "recovery-status" : `notice ${tone} recovery-status`}
        role={done ? "status" : "alert"}
      >
        {done ? (
          <span className="identity-glyph" aria-hidden="true">
            <Icon name={marks[tone]} size={20} />
          </span>
        ) : (
          <Icon name={marks[tone]} size={16} />
        )}
        <div>
          <h2>{heading}</h2>
          <p>{children}</p>
        </div>
      </div>
      {actions && <div className="identity-actions">{actions}</div>}
    </div>
  );
}

export function RecoveryUnavailable({ login }: { login: string }) {
  const { shortName } = useSite();
  const steps = [
    `Peça à equipe responsável pelo ${shortName} que redefina a sua senha.`,
    "Entre com a senha nova e troque-a em Minha conta, na página Segurança.",
  ];

  return (
    <div className="identity-status">
      <p className="identity-lead" role="status">
        Esta instalação não envia e-mails de recuperação.
      </p>
      <section className="identity-next" aria-labelledby="recuperacao-passos">
        <h2 id="recuperacao-passos">Como voltar a entrar</h2>
        <ol>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <div className="identity-actions">
        <a className="button primary" href={login}>
          Voltar para a entrada
        </a>
      </div>
    </div>
  );
}
