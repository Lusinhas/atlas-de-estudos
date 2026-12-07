import type { ReactNode } from "react";
import { Secret } from "~/features/identity/controls";
import { Code } from "~/features/identity/totp";
import { ButtonLink, Icon, usePress } from "~/ui/elements";

type Tone = "success" | "warning" | "danger";

interface StatusProps {
  heading: string;
  tone: Tone;
  children: ReactNode;
}

const recoveryLink = "/?conta=recuperar";
const marks: Record<Tone, string> = {
  success: "mailed",
  warning: "info",
  danger: "error",
};

export function RecoveryFields({ method }: { method: "none" | "passkey" | "totp" }) {
  return (
    <>
      <Secret label="Nova senha" creating />
      {method === "totp" && (
        <fieldset className="recovery-factor">
          <legend>
            <Icon name="phone" size={16} />
            Confirme com o autenticador
          </legend>
          <Code />
        </fieldset>
      )}
      {method === "passkey" && (
        <p className="notice">
          <Icon name="key" size={18} />
          Use a passkey cadastrada para confirmar a troca.
        </p>
      )}
    </>
  );
}

export function RecoveryProblem({ retry }: { retry?: () => void }) {
  const control = usePress<HTMLButtonElement>(Boolean(retry));

  return (
    <div className="recovery-problem">
      {retry ? (
        <RecoveryStatus heading="Não foi possível verificar o link" tone="danger">
          Tente novamente em alguns instantes.
        </RecoveryStatus>
      ) : (
        <RecoveryStatus heading="Link inválido ou expirado" tone="danger">
          O link expirou, já foi usado ou está incompleto.
        </RecoveryStatus>
      )}
      {retry ? (
        <button
          ref={control}
          type="button"
          className="button primary"
          data-press
          onClick={retry}
        >
          <Icon name="refresh" size={16} />
          Tentar novamente
        </button>
      ) : (
        <ButtonLink href={recoveryLink} primary press>
          Solicitar novo link
        </ButtonLink>
      )}
    </div>
  );
}

export function RecoveryStatus({ heading, tone, children }: StatusProps) {
  return (
    <div
      className={`notice ${tone} recovery-status identity-step`}
      role={tone === "success" ? "status" : "alert"}
    >
      <Icon name={marks[tone]} size={20} />
      <div>
        <h2>{heading}</h2>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function RecoveryPending() {
  return (
    <p className="recovery-progress" role="status">
      <span className="loading-dots">Verificando o link de recuperação</span>
    </p>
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
