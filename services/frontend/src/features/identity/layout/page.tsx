import type { PageProps } from "~/application/routing";
import { Account } from "~/features/identity/account";
import { Recover, Reset } from "~/features/identity/recovery";
import { Inbox, Login, Register, Verify } from "~/features/identity/screen";
import type { StudentSession } from "~/features/identity/session";
import { Icon } from "~/ui/elements";

import { useSignupNavigation } from "./navigation";
import { titles } from "./route";

export function Identity({ url: address, data }: PageProps) {
  const state = data as StudentSession;
  const { url, screen, recipient, registered } = useSignupNavigation(
    address,
    state.authenticated,
  );

  if (screen === "conta") {
    return <Account initial={state} />;
  }

  if (screen === "cadastro") {
    return <Register state={state} onRegistered={registered} />;
  }

  if (screen === "confira-email") {
    return <Inbox recipient={recipient} />;
  }

  if (screen === "verificar") {
    return <Verify />;
  }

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
          <h1 id="identity-title" tabIndex={-1}>
            {titles[screen]}
          </h1>
          {screen === "recuperar" && (
            <Recover available={state.passwordRecoveryAvailable} />
          )}
          {screen === "redefinir" && (
            <Reset available={state.passwordRecoveryAvailable} />
          )}
          {screen === "entrar" && <Login initial={state} url={url} />}
        </section>
      </div>
    </div>
  );
}
