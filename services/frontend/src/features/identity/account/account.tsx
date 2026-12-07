import { useState } from "react";
import { AccountFactors } from "~/features/identity/factors";
import { read, type StudentSession } from "~/features/identity/session";
import { PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";

import { Password } from "./password";
import { Address, Profile } from "./profile";
import { Username } from "./username";

type Update = (change: (account: StudentSession) => StudentSession) => void;

export function Account({ initial }: { initial: StudentSession }) {
  const [state, update] = useState(initial);

  function refresh() {
    void read<StudentSession>("session")
      .then(update)
      .catch(() => location.reload());
  }

  return (
    <div className="wrap page account-settings">
      <Crumb trail={[{ label: "Minha conta" }]} />
      <PageHeader
        eyebrow="Conta de estudante"
        title="Minha conta"
        description="Gerencie seu acesso e os métodos de segurança da sua conta."
        image="/art/sections/home-write.png"
      />
      <div className="account-layout">
        <div className="board-stack">
          <Access state={state} update={update} />
          <AccountFactors methods={state.methods} onChange={refresh} />
        </div>
        <Profile state={state} />
      </div>
    </div>
  );
}

function Access({ state, update }: { state: StudentSession; update: Update }) {
  return (
    <section className="board" aria-labelledby="account-access">
      <header className="board-head">
        <h2 id="account-access">Acesso</h2>
        {state.email && (
          <p>
            Entrada com <Address value={state.email} />
          </p>
        )}
      </header>
      <Username
        initial={state.username}
        onChange={(username) => update((account) => ({ ...account, username }))}
      />
      <Password />
    </section>
  );
}
