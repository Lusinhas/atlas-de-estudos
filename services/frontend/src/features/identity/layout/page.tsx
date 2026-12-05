import type { PageProps } from "~/application/routing";
import { Account } from "~/features/identity/account";
import { Recover, Reset } from "~/features/identity/recovery";
import { Login, Register, Verify } from "~/features/identity/screen";
import type { StudentSession } from "~/features/identity/session";
import { Icon } from "~/ui/elements";

import { accountScreen, titles } from "./route";

export function Identity({ url: address, data }: PageProps) {
  const url = new URL(address);
  const state = data as StudentSession;
  const screen = accountScreen(url, state.authenticated);

  return (
    <div className="wrap identity">
      <a className="identity-back" href="/">
        <Icon name="back" size={16} /> Voltar ao início
      </a>
      <div className="identity-card" data-screen={screen}>
        <div className="identity-visual" aria-hidden="true">
          <img src="/art/sections/home-write.png" alt="" fetchPriority="high" />
        </div>
        <section className="identity-content" aria-labelledby="identity-title">
          <h1 id="identity-title">{titles[screen]}</h1>
          {screen === "recuperar" && <Recover />}
          {screen === "redefinir" && <Reset />}
          {screen === "entrar" && <Login initial={state} url={url} />}
          {screen === "cadastro" && <Register state={state} />}
          {screen === "conta" && <Account initial={state} />}
          {screen === "verificar" && <Verify />}
        </section>
      </div>
    </div>
  );
}
