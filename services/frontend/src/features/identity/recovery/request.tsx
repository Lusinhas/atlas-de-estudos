import { useState } from "react";
import { Action, Email } from "~/features/identity/controls";
import { IdentityError, submit } from "~/features/identity/session";
import { RecoveryStatus, RecoveryUnavailable } from "~/features/identity/verification";

export const recoveryLink = "/?conta=recuperar";

export function Recover({ available }: { available: boolean }) {
  const [result, setResult] = useState<"sent" | "unavailable">();

  if (!available || result === "unavailable") {
    return <RecoveryUnavailable />;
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

  return result === "sent" ? (
    <RecoveryStatus heading="Confira sua caixa de entrada" tone="success">
      Se houver uma conta com esse e-mail, você receberá um link para criar uma nova
      senha.
    </RecoveryStatus>
  ) : (
    <section className="board" aria-labelledby="recover-heading">
      <header className="board-head">
        <h2 id="recover-heading">Link de recuperação</h2>
        <p>Válido por 15 minutos</p>
      </header>
      <Action label="Enviar link de recuperação" perform={send}>
        <p className="identity-lead">Informe o e-mail usado para entrar no Atlas.</p>
        <Email />
      </Action>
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
