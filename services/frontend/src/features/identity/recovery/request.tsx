import { useState } from "react";
import { RecoveryStatus, RecoveryUnavailable } from "~/features/factors/verification";
import { Action, Email } from "~/features/identity/controls";
import { titles } from "~/features/identity/layout/route";
import { IdentityPanel } from "~/features/identity/layout/status";
import { IdentityError, submit } from "~/features/identity/session";
import { useSite } from "~/ui/brand";

export const recoveryLink = "/?conta=recuperar";

interface RecoverProps {
  available: boolean;
  login: string;
}

type Result = "sent" | "unavailable";

export function Recover({ available, login }: RecoverProps) {
  const [result, setResult] = useState<Result>();
  const unavailable = !available || result === "unavailable";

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
    <IdentityPanel
      icon={result === "sent" ? "mailed" : "key"}
      title={titles.recuperar}
      back={unavailable ? undefined : login}
    >
      {unavailable ? (
        <RecoveryUnavailable login={login} />
      ) : (
        <Request sent={result === "sent"} send={send} />
      )}
    </IdentityPanel>
  );
}

interface RequestProps {
  sent: boolean;
  send: (form: FormData, signal: AbortSignal) => Promise<void>;
}

function Request({ sent, send }: RequestProps) {
  const { shortName } = useSite();

  return sent ? (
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
