import { useState } from "react";
import { AccountFactors } from "~/features/identity/factors";
import { read, type StudentSession } from "~/features/identity/session";
import { Crumb } from "~/ui/common";
import { PageHeader } from "~/ui/elements";

import { Password } from "./password";
import { Address, Profile } from "./profile";
import { Username } from "./username";

export function Account({ initial }: { initial: StudentSession }) {
  const [state, update] = useState(initial);

  function refresh() {
    void read<StudentSession>("session")
      .then(update)
      .catch(() => location.reload());
  }

  return (
    <div className="wrap page account-settings">
      <Crumb label="Minha conta" />
      <PageHeader
        eyebrow="Conta de estudante"
        title="Minha conta"
        description="Gerencie seu acesso e os métodos de segurança da sua conta."
        image="/art/sections/home-write.png"
      />
      <div className="account-layout">
        <Profile state={state} />
        <div className="account-main">
          <section className="account-section" aria-labelledby="account-access">
            <header className="section-head">
              <h2 id="account-access">Acesso</h2>
              {state.email && (
                <p>
                  Entrada com <Address value={state.email} />
                </p>
              )}
            </header>
            <div className="list account-cards">
              <Username
                initial={state.username}
                onChange={(username) => update((account) => ({ ...account, username }))}
              />
              <Password />
            </div>
          </section>
          <AccountFactors methods={state.methods} onChange={refresh} />
        </div>
      </div>
    </div>
  );
}
