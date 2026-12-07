import { navigate } from "~/features/identity/access";
import { Action, Secret } from "~/features/identity/controls";
import { submit } from "~/features/identity/session";
import { Icon, PanelSummary } from "~/ui/elements";

export function Password() {
  async function save(data: FormData) {
    await submit("password", Object.fromEntries(data));
    navigate("/?conta=entrar&senha=alterada");
  }

  return (
    <details className="disclosure account-card">
      <PanelSummary>
        <span className="identity-glyph">
          <Icon name="lock" size={18} />
        </span>
        <span className="account-summary">
          <strong>Senha</strong>
          <small>Atualize a senha usada para entrar na plataforma.</small>
        </span>
        <span className="account-toggle">
          Alterar senha
          <Icon name="down" size={16} />
        </span>
      </PanelSummary>
      <div className="disclosure-content">
        <Action
          className="identity-form account-form"
          label="Salvar nova senha"
          perform={save}
        >
          <Secret name="currentPassword" label="Senha atual" />
          <Secret name="newPassword" label="Nova senha" creating />
          <p className="notice">
            <Icon name="info" size={18} />
            Após a alteração, entre novamente em cada aparelho.
          </p>
        </Action>
      </div>
    </details>
  );
}
