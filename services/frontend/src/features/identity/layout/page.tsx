import type { PageProps } from "~/application/routing";
import { Account } from "~/features/identity/account";
import { Recover, Reset } from "~/features/identity/recovery";
import { Inbox, Login, Register, Verify } from "~/features/identity/screen";
import type { StudentSession } from "~/features/identity/session";
import { Illustration } from "~/ui/elements";

import { useSignupNavigation } from "./navigation";
import { titles } from "./route";
import { IdentityBack } from "./status";

export function Identity({ url: address, data }: PageProps) {
  const state = data as StudentSession;
  const { url, screen, recipient, registered } = useSignupNavigation(
    address,
    state.authenticated,
  );
  const login = state.accessRequired ? "/?conta=entrar" : "/entrar";

  if (screen === "conta") {
    return <Account initial={state} />;
  }

  if (screen === "cadastro") {
    return <Register state={state} login={login} onRegistered={registered} />;
  }

  if (screen === "confira-email") {
    return <Inbox login={login} recipient={recipient} />;
  }

  if (screen === "verificar") {
    return <Verify login={login} />;
  }

  return (
    <div className="wrap identity">
      <IdentityBack login={screen === "entrar" ? undefined : login} />
      <div className="identity-card" data-screen={screen}>
        <Illustration
          as="div"
          className="identity-visual"
          src="/art/sections/home-write.png"
          priority
        />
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
