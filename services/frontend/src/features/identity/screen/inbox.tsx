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
      back={login}
      description="Abra a mensagem do Atlas e siga o link para confirmar seu endereço. O link é válido por 30 minutos."
    >
      {recipient && (
        <dl className="fact identity-recipient">
          <dt>E-mail informado</dt>
          <dd>{recipient}</dd>
        </dl>
      )}
      {recipient && <Resend recipient={recipient} />}
    </IdentityPanel>
  );
}

function Resend({ recipient }: { recipient: string }) {
  return (
    <Action
      variant="secondary"
      className="identity-form"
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
  );
}
