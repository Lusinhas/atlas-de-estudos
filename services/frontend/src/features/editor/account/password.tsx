import { type EditorState, request, useAction } from "~/features/editor/session";
import { Action, Secret } from "~/features/identity/controls";
import { ContentSection } from "~/features/identity/settings";
import { Icon, Toast } from "~/ui/elements";
import { SettingRow, SettingsFooter } from "~/ui/settings";

export function Account({ state }: { state: EditorState }) {
  if (state.studentSession) {
    return (
      <ContentSection rows title="Conta de estudante">
        <SettingRow
          id="account-student-security"
          title="Senha e verificação em duas etapas"
          description="Você entrou com a sua conta de estudante. A senha e os métodos de acesso ficam em Segurança."
        >
          <a className="button" href="/conta/seguranca">
            <Icon name="lock" size={16} />
            Abrir segurança
          </a>
        </SettingRow>
      </ContentSection>
    );
  }

  return (
    <>
      <Password token={state.token ?? ""} />
      <Leave state={state} />
    </>
  );
}

function Password({ token }: { token: string }) {
  async function save(form: FormData) {
    await request("password", "POST", token, Object.fromEntries(form));
    location.reload();
  }

  return (
    <ContentSection
      rows
      title="Senha"
      description="Ao concluir a troca, as outras sessões desta conta são encerradas."
    >
      <Action
        label="Alterar senha"
        perform={save}
        className="setting-form field-grid"
        footer={(buttons) => <SettingsFooter>{buttons}</SettingsFooter>}
      >
        <Secret name="currentPassword" label="Senha atual" />
        <Secret name="newPassword" label="Nova senha" creating />
      </Action>
    </ContentSection>
  );
}

function Leave({ state }: { state: EditorState }) {
  const action = useAction();

  function leave() {
    action.run(async () => {
      await request("logout", "POST", state.token ?? "");
      location.assign("/admin");

      return undefined;
    });
  }

  return (
    <ContentSection rows title="Sessão">
      <SettingRow
        id="account-sair-da-administracao"
        title="Sair da administração"
        description={`Você entrou como ${state.username ?? "equipe"}. A sessão termina neste aparelho.`}
      >
        <button
          type="button"
          className="button"
          aria-disabled={action.pending || undefined}
          data-busy={action.pending || undefined}
          onClick={leave}
        >
          <Icon name="logout" size={16} />
          Sair da administração
        </button>
      </SettingRow>
      <Toast {...action.notice} />
    </ContentSection>
  );
}
