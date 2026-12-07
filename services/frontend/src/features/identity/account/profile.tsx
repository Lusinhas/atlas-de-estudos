import { navigate } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
import { roles, type StudentSession, submit } from "~/features/identity/session";
import { ButtonLink, Icon } from "~/ui/elements";

export function Profile({ state }: { state: StudentSession }) {
  const name = state.username || state.email || "";
  const initial = [...name][0]?.toUpperCase();
  const editorial = state.role && state.role !== "student";

  async function leave() {
    await submit("logout");
    navigate(state.accessRequired ? "/?conta=entrar" : "/entrar");
  }

  return (
    <section className="panel account-profile" aria-label="Perfil">
      <div className="account-identity">
        <span className="account-avatar" aria-hidden="true">
          {initial}
        </span>
        <div>
          <strong>
            <Address value={name} />
          </strong>
          {state.username && state.email && (
            <span>
              <Address value={state.email} />
            </span>
          )}
          {state.role && <span className="tag">{roles[state.role]}</span>}
        </div>
      </div>
      <div className="account-actions">
        {editorial && (
          <ButtonLink href="/admin">
            <Icon name="edit" size={16} />
            Painel editorial
          </ButtonLink>
        )}
        <Action
          className="identity-form"
          variant="secondary"
          label={
            <>
              <Icon name="logout" size={16} />
              Sair da conta
            </>
          }
          perform={leave}
        />
      </div>
    </section>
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
