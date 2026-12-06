import { Mail } from "lucide-react";
import { Action } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { submit } from "~/features/identity/session";
import { ButtonLink } from "~/ui/elements";

export function Inbox({ recipient }: { recipient?: string }) {
  return (
    <IdentityPanel title="Confira seu e-mail" icon={Mail}>
      <p>
        Abra a mensagem do Atlas e siga o link para confirmar seu endereço. O link é
        válido por 30 minutos.
      </p>
      <div className="actions">
        <ButtonLink href="/" primary press>
          Voltar ao início
        </ButtonLink>
        {recipient && (
          <div className="identity-secondary">
            <Action
              label="Reenviar e-mail"
              perform={async (_, signal) => {
                await submit("resend", { email: recipient }, signal);
                return "Se o endereço ainda precisar de confirmação, você receberá outra mensagem.";
              }}
            />
          </div>
        )}
      </div>
    </IdentityPanel>
  );
}
