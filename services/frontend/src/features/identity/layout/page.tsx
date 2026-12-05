import type { PageProps } from "~/application/routing";
import { Account } from "~/features/identity/account";
import { Login, Register, Verify } from "~/features/identity/screen";
import type { StudentSession } from "~/features/identity/session";

import { accountScreen, titles } from "./route";

export function Identity({ url: address, data }: PageProps) {
  const url = new URL(address);
  const state = data as StudentSession;
  const screen = accountScreen(url, state.authenticated);

  return (
    <div className="wrap identity">
      <div className="identity-card">
        <div className="identity-visual">
          <div className="poster">
            <div>
              <img src="/art/sections/student.png" alt="" fetchPriority="high" />
            </div>
          </div>
        </div>
        <section className="identity-content" aria-labelledby="identity-title">
          <h1 id="identity-title">{titles[screen]}</h1>
          {screen === "entrar" && <Login initial={state} url={url} />}
          {screen === "cadastro" && <Register state={state} />}
          {screen === "conta" && <Account initial={state} />}
          {screen === "verificar" && <Verify />}
        </section>
      </div>
    </div>
  );
}
