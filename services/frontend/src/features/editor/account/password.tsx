import type { FormEvent } from "react";
import { request, useAction } from "~/features/editor/session";
import { Secret } from "~/features/identity/controls";
import { Icon, Toast } from "~/ui/elements";

export function Account({ token, inline }: { token: string; inline?: boolean }) {
  if (inline) {
    return <PasswordForm token={token} />;
  }

  return (
    <section className="board" aria-labelledby="password-heading">
      <header className="board-head">
        <h2 id="password-heading">Alterar senha</h2>
        <p>Senha atual e nova senha</p>
      </header>
      <PasswordForm token={token} />
    </section>
  );
}

function PasswordForm({ token }: { token: string }) {
  const action = useAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    action.run(async () => {
      await request("password", "POST", token, Object.fromEntries(form));
      location.reload();

      return undefined;
    });
  }

  return (
    <form
      method="post"
      aria-label="Alterar senha"
      className="field-rows"
      aria-busy={action.pending}
      onSubmit={submit}
    >
      <Secret name="currentPassword" label="Senha atual" />
      <Secret name="newPassword" label="Nova senha" creating />
      <p className="row-note row-indent">
        <Icon name="info" size={16} />
        Ao concluir a troca, as outras sessões desta conta são encerradas.
      </p>
      <div className="row-actions">
        <button className="button primary" type="submit" disabled={action.pending}>
          <Icon name="key" size={16} />
          Alterar senha
        </button>
      </div>
      <Toast {...action.notice} />
    </form>
  );
}
