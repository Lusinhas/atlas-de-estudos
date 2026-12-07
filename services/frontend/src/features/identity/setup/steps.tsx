import { Field, Secret } from "~/features/identity/controls";
import type { Factor } from "~/features/identity/session";
import { type Prepared, Provision } from "~/features/identity/totp";
import { Icon } from "~/ui/elements";

interface SetupProps {
  method: Factor;
  removing?: { last: boolean };
  stage: "password" | "passkey" | Prepared;
}

export function SetupSteps({ method, removing, stage }: SetupProps) {
  if (stage === "passkey") {
    return (
      <p className="notice" role="status">
        <Icon name="key" size={16} />
        Confirme o acesso com a mesma passkey para ativá-la na sua conta.
      </p>
    );
  }

  if (stage !== "password") {
    return <Provision setup={stage} />;
  }

  return (
    <>
      {removing ? (
        <Removal last={removing.last} />
      ) : (
        <p className="identity-lead">
          Confirme sua senha para continuar a configuração.
        </p>
      )}
      {!removing && method === "passkey" && (
        <Field
          label="Nome da passkey"
          name="label"
          autoComplete="off"
          maxLength={100}
          required
        />
      )}
      <Secret label="Senha atual" />
    </>
  );
}

function Removal({ last }: { last: boolean }) {
  return (
    <div className="notice danger">
      <Icon name="alert" size={16} />
      <div className="setup-warning">
        <p>
          Confirme a senha. A remoção exige uma verificação em duas etapas nos últimos
          cinco minutos.
        </p>
        {last && (
          <p>Ao remover o último método, o acesso voltará a exigir apenas a senha.</p>
        )}
      </div>
    </div>
  );
}
