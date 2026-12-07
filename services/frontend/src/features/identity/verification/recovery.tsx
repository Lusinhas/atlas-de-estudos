import { Secret } from "~/features/identity/controls";
import { Code } from "~/features/identity/totp";
import { ButtonLink, Icon, usePress } from "~/ui/elements";

import { RecoveryStatus } from "./status";

const recoveryLink = "/?conta=recuperar";

export function RecoveryFields({ method }: { method: "none" | "passkey" | "totp" }) {
  return (
    <>
      <Secret label="Nova senha" creating />
      {method === "totp" && (
        <fieldset className="row-group recovery-factor">
          <legend>
            <Icon name="phone" size={16} />
            Confirme com o autenticador
          </legend>
          <Code />
        </fieldset>
      )}
      {method === "passkey" && (
        <p className="row-note">
          <Icon name="key" size={16} />
          Use a passkey cadastrada para confirmar a troca.
        </p>
      )}
    </>
  );
}

export function RecoveryProblem({ retry }: { retry?: () => void }) {
  return retry ? (
    <RecoveryStatus
      heading="Não foi possível verificar o link"
      tone="danger"
      actions={<Retry retry={retry} />}
    >
      Tente novamente em alguns instantes.
    </RecoveryStatus>
  ) : (
    <RecoveryStatus
      heading="Link inválido ou expirado"
      tone="danger"
      actions={
        <ButtonLink href={recoveryLink} primary press>
          Solicitar novo link
        </ButtonLink>
      }
    >
      O link expirou, já foi usado ou está incompleto.
    </RecoveryStatus>
  );
}

function Retry({ retry }: { retry: () => void }) {
  const control = usePress<HTMLButtonElement>(true);

  return (
    <button
      ref={control}
      type="button"
      className="button primary"
      data-press
      onClick={retry}
    >
      <Icon name="refresh" size={16} />
      Tentar novamente
    </button>
  );
}

export function RecoveryPending() {
  return (
    <div className="board">
      <p className="board-row recovery-progress" role="status">
        <span className="loading-dots">Verificando o link de recuperação</span>
      </p>
    </div>
  );
}
