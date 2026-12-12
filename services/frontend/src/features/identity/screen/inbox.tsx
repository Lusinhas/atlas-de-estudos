import { Action } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { submit } from "~/features/identity/session";
import { useSite } from "~/ui/brand";
import { labelled } from "~/ui/common";
import { ButtonLink, Icon } from "~/ui/elements";

interface InstructionsProps {
  login: string;
  required: boolean;
}

const missing = "Não encontrou a mensagem? Confira as pastas de spam e de promoções.";
const resent =
  "Se o endereço ainda precisar de confirmação, você receberá outra mensagem.";
const pending =
  "Para concluir o cadastro, confirme o endereço pelo link que enviamos ao seu e-mail.";
const optional =
  "não pede confirmação de e-mail. Entre com o seu e-mail e a sua senha.";

export function Inbox({ login, recipient }: { login: string; recipient?: string }) {
  const { shortName } = useSite();

  return (
    <IdentityPanel
      icon="mailed"
      title="Confira seu e-mail"
      back={login}
      description={
        `Abra a mensagem do ${shortName} e siga o link para confirmar seu endereço. ` +
        "O link é válido por 30 minutos."
      }
    >
      {recipient && (
        <dl className="fact identity-recipient">
          <dt>{labelled("E-mail informado")}</dt>
          <dd>{recipient}</dd>
        </dl>
      )}
      {recipient ? (
        <Resend recipient={recipient} />
      ) : (
        <p className="identity-lead">{missing}</p>
      )}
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

export function Instructions({ login, required }: InstructionsProps) {
  const { shortName } = useSite();
  const lead = required ? pending : `O ${shortName} ${optional}`;

  return (
    <div className="identity-status">
      <p className="identity-lead">{lead}</p>
      {required && (
        <section className="identity-next" aria-labelledby="verificacao-passos">
          <h2 id="verificacao-passos">Como confirmar</h2>
          <ol>
            {steps(shortName).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      )}
      <div className="identity-actions">
        <ButtonLink href={login} primary press>
          Voltar para a entrada
        </ButtonLink>
      </div>
    </div>
  );
}

function steps(name: string) {
  return [
    `Abra a mensagem “${name}: confirme seu e-mail”, enviada no cadastro.`,
    "Siga o link da mensagem. Ele vale por 30 minutos.",
    missing,
  ];
}
