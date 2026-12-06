import { LogOut, UserRound } from "lucide-react";
import { useState } from "react";
import { navigate } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
import { AccountFactors } from "~/features/identity/factors";
import { read, roles, type StudentSession, submit } from "~/features/identity/session";
import { PageHeader } from "~/ui/elements";

import { Password } from "./password";
import { Username } from "./username";

export function Account({ initial }: { initial: StudentSession }) {
  const [state, update] = useState(initial);

  return (
    <div className="wrap page account-settings">
      <nav className="crumb" aria-label="Caminho da página">
        <a href="/">Início</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Minha conta</span>
      </nav>
      <PageHeader
        title="Minha conta"
        description="Gerencie seu acesso e os métodos de segurança da sua conta."
      />
      <section className="panel account-panel account-profile" aria-label="Perfil">
        <span className="account-glyph">
          <UserRound aria-hidden="true" size={21} />
        </span>
        <div>
          <strong>{state.username || state.email}</strong>
          {state.username && <p>{state.email}</p>}
          {state.role && <p>{roles[state.role]}</p>}
        </div>
        {state.role && state.role !== "student" && (
          <a href="/admin">Painel editorial</a>
        )}
      </section>
      <div className="account-sheet">
        <Username
          initial={state.username}
          onChange={(username) => update((account) => ({ ...account, username }))}
        />
        <Password />
        <AccountFactors
          methods={state.methods}
          onChange={() => {
            void read<StudentSession>("session")
              .then(update)
              .catch(() => location.reload());
          }}
        />
      </div>
      <div className="account-logout">
        <Action
          variant="secondary"
          label={
            <>
              <LogOut aria-hidden="true" size={17} />
              Sair da conta
            </>
          }
          perform={async () => {
            await submit("logout");
            navigate(state.accessRequired ? "/?conta=entrar" : "/entrar");
          }}
        />
      </div>
    </div>
  );
}
