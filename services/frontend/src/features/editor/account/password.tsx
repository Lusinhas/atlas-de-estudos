import type { FormEvent } from "react";
import { request, useAction } from "~/features/editor/session";
import { Secret } from "~/features/identity/controls";
import { Icon, Toast } from "~/ui/elements";

export function Account({ token, inline }: { token: string; inline?: boolean }) {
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
      className={
        inline ? "editor-form editor-password" : "editor-form panel editor-password"
      }
      aria-busy={action.pending}
      onSubmit={submit}
    >
      {!inline && <h2>Alterar senha</h2>}
      <Secret name="currentPassword" label="Senha atual" />
      <Secret name="newPassword" label="Nova senha" creating />
      <p className="notice">
        <Icon name="info" size={16} />
        Ao concluir a troca, as outras sessões desta conta são encerradas.
      </p>
      <button className="button primary" type="submit" disabled={action.pending}>
        <Icon name="key" size={16} />
        Alterar senha
      </button>
      <Toast {...action.notice} />
    </form>
  );
}
