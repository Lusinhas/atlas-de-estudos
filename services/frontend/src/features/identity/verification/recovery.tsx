import { CircleAlert, KeyRound, MailCheck, Smartphone } from "lucide-react";
import type { ReactNode } from "react";
import { Secret } from "~/features/identity/controls";
import { Code } from "~/features/identity/totp";

const recoveryLink = "/?conta=recuperar";

export function RecoveryFields({ method }: { method: "none" | "passkey" | "totp" }) {
  return (
    <>
      <Secret label="Nova senha" creating />
      {method === "totp" && (
        <fieldset className="recovery-factor">
          <legend>
            <Smartphone size={17} aria-hidden="true" /> Confirme com o autenticador
          </legend>
          <Code />
        </fieldset>
      )}
      {method === "passkey" && (
        <p className="recovery-hint">
          <KeyRound size={17} aria-hidden="true" /> Use a passkey cadastrada para
          confirmar a troca.
        </p>
      )}
    </>
  );
}

export function RecoveryProblem({ retry }: { retry?: () => void }) {
  return (
    <>
      <RecoveryStatus
        heading={
          retry ? "Não foi possível verificar o link" : "Link inválido ou expirado"
        }
      >
        {retry
          ? "Tente novamente em alguns instantes."
          : "O link expirou, já foi usado ou está incompleto."}
      </RecoveryStatus>
      {retry ? (
        <button type="button" className="button primary" onClick={retry}>
          Tentar novamente
        </button>
      ) : (
        <a className="button primary" href={recoveryLink}>
          Solicitar novo link
        </a>
      )}
    </>
  );
}

export function RecoveryStatus({
  heading,
  sent,
  children,
}: {
  heading: string;
  sent?: boolean;
  children: ReactNode;
}) {
  const Glyph = sent ? MailCheck : CircleAlert;

  return (
    <div className="recovery-status" role={sent ? "status" : "alert"}>
      <Glyph size={22} aria-hidden="true" />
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
      Verificando o link de recuperação…
    </p>
  );
}

export function RecoveryUnavailable() {
  return (
    <>
      <RecoveryStatus heading="Recuperação indisponível">
        A recuperação por e-mail não está disponível nesta instalação. Se precisar de
        ajuda, fale com a equipe responsável.
      </RecoveryStatus>
      <a className="button primary" href="/?conta=entrar">
        Voltar para o login
      </a>
    </>
  );
}
