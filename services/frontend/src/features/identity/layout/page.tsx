import type { PageProps } from "~/application/routing";
import { Account } from "~/features/identity/account";
import { Recover, Reset } from "~/features/identity/recovery";
import { Inbox, Login, Register, Verify } from "~/features/identity/screen";
import type { StudentSession } from "~/features/identity/session";

import { useSignupNavigation } from "./navigation";
import { titles } from "./route";
import { IdentityPanel } from "./status";

export function Identity({ url: address, data }: PageProps) {
  const state = data as StudentSession;
  const { url, screen, recipient, registered } = useSignupNavigation(
    address,
    state.authenticated,
  );
  const login = state.accessRequired ? "/?conta=entrar" : "/entrar";
  const entry = screen === "entrar";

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
    <IdentityPanel
      title={titles[screen]}
      scene={entry ? "access" : "recovery"}
      icon={entry ? "login" : "key"}
      back={entry ? "/" : login}
    >
      {screen === "recuperar" && (
        <Recover available={state.passwordRecoveryAvailable} />
      )}
      {screen === "redefinir" && <Reset available={state.passwordRecoveryAvailable} />}
      {entry && <Login initial={state} url={url} />}
    </IdentityPanel>
  );
}
