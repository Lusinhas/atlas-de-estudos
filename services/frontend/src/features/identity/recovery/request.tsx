import { useState } from "react";
import { Action } from "~/features/identity/controls";
import { Email } from "~/features/identity/screen/register";
import { IdentityError, submit } from "~/features/identity/session";
import { RecoveryStatus, RecoveryUnavailable } from "~/features/identity/verification";
import { ButtonLink } from "~/ui/elements";

export const recoveryLink = "/?conta=recuperar";
const login = "/?conta=entrar";

export function Recover({ available }: { available: boolean }) {
  const [result, setResult] = useState<"sent" | "unavailable">();

  if (!available || result === "unavailable") {
    return (
      <section className="panel verification-panel recovery-reset">
        <RecoveryUnavailable />
      </section>
    );
  }

  async function send(form: FormData, signal: AbortSignal) {
    try {
      await submit("password/reset/request", { email: form.get("email") }, signal);
      if (!signal.aborted) {
        setResult("sent");
      }
    } catch (error) {
      if (!recoveryUnavailable(error)) {
        throw error;
      }

      if (!signal.aborted) {
        setResult("unavailable");
      }
    }
  }

  return (
    <section className="panel verification-panel recovery-reset">
      {result === "sent" ? (
        <>
          <RecoveryStatus heading="Confira sua caixa de entrada" sent>
            Se houver uma conta com esse e-mail, você receberá um link para criar uma
            nova senha.
          </RecoveryStatus>
          <ButtonLink href={login} primary press>
            Voltar para o login
          </ButtonLink>
        </>
      ) : (
        <>
          <Action label="Enviar link de recuperação" perform={send}>
            <p>Informe o e-mail usado para entrar no Atlas.</p>
            <Email />
          </Action>
          <a className="recovery-other" href={login}>
            Voltar para o login
          </a>
        </>
      )}
    </section>
  );
}

export function recoveryUnavailable(error: unknown) {
  return (
    error instanceof IdentityError &&
    error.status === 503 &&
    error.code === "RECOVERY_UNAVAILABLE"
  );
}
