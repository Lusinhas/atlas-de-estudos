import { ChevronDown, LockKeyhole } from "lucide-react";
import { navigate } from "~/features/identity/access";
import { Action, Secret } from "~/features/identity/controls";
import { submit } from "~/features/identity/session";
import { PanelSummary } from "~/ui/elements";

export function Password() {
  return (
    <details className="panel account-panel account-disclosure disclosure">
      <PanelSummary className="press-feedback">
        <span className="account-glyph">
          <LockKeyhole aria-hidden="true" size={21} />
        </span>
        <span className="account-summary">
          <span>Senha</span>
          <small>Atualize a senha usada para entrar na plataforma.</small>
        </span>
        <span className="account-summary-action">
          Alterar senha <ChevronDown aria-hidden="true" size={16} />
        </span>
      </PanelSummary>
      <div className="disclosure-content">
        <Action
          label="Salvar nova senha"
          perform={async (data) => {
            await submit("password", Object.fromEntries(data));
            navigate("/?conta=entrar&senha=alterada");
          }}
        >
          <Secret name="currentPassword" label="Senha atual" />
          <Secret name="newPassword" label="Nova senha" creating />
          <p>Após a alteração, entre novamente em cada aparelho.</p>
        </Action>
      </div>
    </details>
  );
}
