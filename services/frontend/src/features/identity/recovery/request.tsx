import { useState } from "react";
import { Action, Email } from "~/features/identity/controls";
import { IdentityError, submit } from "~/features/identity/session";
import { RecoveryStatus, RecoveryUnavailable } from "~/features/identity/verification";
import { useSite } from "~/ui/brand";

export const recoveryLink = "/?conta=recuperar";

interface RecoverProps {
  available: boolean;
  login: string;
}

export function Recover({ available, login }: RecoverProps) {
  const [result, setResult] = useState<"sent" | "unavailable">();
  const { shortName } = useSite();

  if (!available || result === "unavailable") {
    return <RecoveryUnavailable login={login} />;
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
    <Action label="Enviar link de recuperação" perform={send} className="identity-form">
      <p className="identity-lead">
        {`Informe o e-mail usado para entrar no ${shortName}. ` +
          "O link vale por 15 minutos."}
      </p>
      <Email />
    </Action>
  );
}

export function recoveryUnavailable(error: unknown) {
  return (
    error instanceof IdentityError &&
    error.status === 503 &&
    error.code === "RECOVERY_UNAVAILABLE"
  );
}
