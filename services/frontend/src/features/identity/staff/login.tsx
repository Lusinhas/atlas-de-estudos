import { request } from "~/features/editor/session";
import { Action, Field, Secret } from "~/features/identity/controls";
import { IdentityPanel } from "~/features/identity/layout/status";
import { useSite } from "~/ui/brand";

export function Login() {
  return <StaffPanel done={() => location.reload()} />;
}

export function StaffPanel({ done }: { done: () => void }) {
  return (
    <IdentityPanel
      icon="shield"
      title="Acesso da equipe"
      description="Entre para revisar e publicar o material da plataforma."
    >
      <StaffForm done={done} />
    </IdentityPanel>
  );
}

function StaffForm({ done }: { done: () => void }) {
  const { shortName } = useSite();

  async function signIn(form: FormData) {
    await request("login", "POST", "", {
      username: form.get("usuario"),
      password: form.get("senha"),
    });
    done();
  }

  return (
    <>
      <Action
        label="Entrar na área editorial"
        perform={signIn}
        className="identity-form"
      >
        <Field
          label="Usuário"
          name="usuario"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <Secret name="senha" label="Senha" />
      </Action>
      <p className="identity-switch">
        {`Estuda no ${shortName}? `}
        <a href="/entrar">Entrar como estudante</a>
      </p>
    </>
  );
}
