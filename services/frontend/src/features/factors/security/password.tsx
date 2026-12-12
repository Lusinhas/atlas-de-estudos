import { navigate } from "~/features/identity/access";
import { Action, Secret } from "~/features/identity/controls";
import { submit } from "~/features/identity/session";
import { ExpandSetting } from "~/features/identity/settings";

export function Password() {
  async function save(data: FormData) {
    await submit("password", Object.fromEntries(data));
    navigate("/?acesso=entrar&senha=alterada");
  }

  return (
    <ExpandSetting
      title="Senha"
      description="Depois da troca, entre de novo em cada aparelho com a nova senha."
      cue="Alterar senha"
    >
      <Action label="Salvar nova senha" perform={save} className="setting-form">
        <Secret name="currentPassword" label="Senha atual" />
        <Secret name="newPassword" label="Nova senha" creating />
      </Action>
    </ExpandSetting>
  );
}
