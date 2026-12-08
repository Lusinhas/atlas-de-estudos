import { navigate } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
import { roles, type StudentSession, submit } from "~/features/identity/session";
import { ContentSection } from "~/features/identity/settings";
import { Icon } from "~/ui/elements";
import { SettingRow } from "~/ui/settings";
import { Username } from "./username";

type Update = (change: (account: StudentSession) => StudentSession) => void;

const duties = {
  student: "Lê o acervo, resolve questões e guarda o próprio caderno.",
  editor: "Também edita os materiais na área editorial.",
  admin: "Também gerencia contas, políticas de acesso e seções do site.",
};

export function Profile({ state, update }: { state: StudentSession; update: Update }) {
  const role = state.role ?? "student";

  return (
    <>
      <ContentSection rows title="Dados da conta">
        <SettingRow
          id="account-e-mail"
          title="E-mail"
          description="Você entra no Atlas com este endereço."
        >
          <span className="setting-value">
            <Address value={state.email ?? ""} />
          </span>
        </SettingRow>
        <Username
          initial={state.username}
          onChange={(username) => update((account) => ({ ...account, username }))}
        />
        <SettingRow id="account-cargo" title="Cargo" description={duties[role]}>
          <span className="setting-value">{roles[role]}</span>
        </SettingRow>
      </ContentSection>
      <Session state={state} />
    </>
  );
}

function Session({ state }: { state: StudentSession }) {
  async function leave() {
    await submit("logout");
    navigate(state.accessRequired ? "/?conta=entrar" : "/entrar");
  }

  return (
    <ContentSection rows title="Sessão">
      <SettingRow
        id="account-sair-da-conta"
        title="Sair da conta"
        description="Encerra a sessão neste aparelho. As outras abas abertas também saem."
      >
        <Action
          className="setting-action"
          variant="secondary"
          label={
            <>
              <Icon name="logout" size={16} />
              Sair da conta
            </>
          }
          perform={leave}
        />
      </SettingRow>
    </ContentSection>
  );
}

export function Address({ value }: { value: string }) {
  const at = value.indexOf("@");

  return at > 0 ? (
    <>
      {value.slice(0, at)}
      <wbr />
      {value.slice(at)}
    </>
  ) : (
    value
  );
}
