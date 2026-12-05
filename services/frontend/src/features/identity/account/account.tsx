import { useState } from "react";
import { navigate } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
import { AccountFactors } from "~/features/identity/factors";
import { read, roles, type StudentSession, submit } from "~/features/identity/session";

import { Password } from "./password";

export function Account({ initial }: { initial: StudentSession }) {
  const [state, update] = useState(initial);

  return (
    <>
      <section className="panel">
        <p>{state.email}</p>
        {state.role && <p>{roles[state.role]}</p>}
        {state.role && state.role !== "student" && (
          <a href="/admin">Painel editorial</a>
        )}
        <Action
          label="Sair da conta"
          perform={async () => {
            await submit("logout");
            navigate(state.accessRequired ? "/?conta=entrar" : "/entrar");
          }}
        />
      </section>
      <Password />
      <AccountFactors
        methods={state.methods}
        onChange={() => {
          void read<StudentSession>("session")
            .then(update)
            .catch(() => location.reload());
        }}
      />
    </>
  );
}
