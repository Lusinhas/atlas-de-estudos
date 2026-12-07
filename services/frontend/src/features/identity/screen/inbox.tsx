import { Action } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { submit } from "~/features/identity/session";
import { Icon } from "~/ui/elements";

const resent =
  "Se o endereço ainda precisar de confirmação, você receberá outra mensagem.";

export function Inbox({ login, recipient }: { login: string; recipient?: string }) {
  return (
    <IdentityPanel
      title="Confira seu e-mail"
      scene="confirmation"
      icon="mail"
      back={login}
    >
      {recipient && (
        <p className="identity-recipient">
          <Icon name="at" size={16} />
          <span>
            E-mail informado: <strong>{recipient}</strong>
          </span>
        </p>
      )}
      <p className="identity-lead">
        Abra a mensagem do Atlas e siga o link para confirmar seu endereço. O link é
        válido por 30 minutos.
      </p>
      {recipient && (
        <Action
          className="identity-form"
          variant="secondary"
          label={
            <>
              <Icon name="refresh" size={16} />
              Reenviar e-mail
            </>
          }
          perform={async (_, signal) => {
            await submit("resend", { email: recipient }, signal);
            return resent;
          }}
        />
      )}
    </IdentityPanel>
  );
}
