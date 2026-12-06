import { Mail } from "lucide-react";
import { useState } from "react";
import { Action, Toast } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { submit } from "~/features/identity/session";

export function Inbox({ recipient }: { recipient?: string }) {
  const [sent, setSent] = useState(false);

  return (
    <IdentityPanel title="Confira seu e-mail" icon={Mail}>
      <p>
        Abra a mensagem do Atlas e siga o link para confirmar seu endereço. O link é
        válido por 30 minutos.
      </p>
      <div className="actions">
        <a className="button primary" href="/">
          Voltar ao início
        </a>
        {recipient && (
          <div className="identity-secondary">
            <Action
              label="Reenviar e-mail"
              perform={async (_, signal) => {
                await submit("resend", { email: recipient }, signal);
                if (!signal.aborted) {
                  setSent(true);
                }
              }}
            />
          </div>
        )}
      </div>
      <Toast
        message={
          sent
            ? "Se o endereço ainda precisar de confirmação, você receberá outra mensagem."
            : ""
        }
        dismiss={() => setSent(false)}
      />
    </IdentityPanel>
  );
}
