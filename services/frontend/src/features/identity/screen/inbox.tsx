import { Action } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { submit } from "~/features/identity/session";
import { Icon } from "~/ui/elements";

const resent =
  "Se o endereço ainda precisar de confirmação, você receberá outra mensagem.";

export function Inbox({ login, recipient }: { login: string; recipient?: string }) {
  return (
    <IdentityPanel title="Confira seu e-mail" scene="confirmation" back={login}>
      <section className="board" aria-labelledby="inbox-heading">
        <header className="board-head">
          <h2 id="inbox-heading">Link de confirmação</h2>
        </header>
        {recipient && (
          <p className="board-row identity-recipient">
            <Icon name="at" size={16} />
            <span>
              E-mail informado: <strong>{recipient}</strong>
            </span>
          </p>
        )}
        <p className="row-note">
          <Icon name="mail" size={16} />
          Abra a mensagem do Atlas e siga o link para confirmar seu endereço. O link é
          válido por 30 minutos.
        </p>
        {recipient && <Resend recipient={recipient} />}
      </section>
    </IdentityPanel>
  );
}

function Resend({ recipient }: { recipient: string }) {
  return (
    <Action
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
  );
}
