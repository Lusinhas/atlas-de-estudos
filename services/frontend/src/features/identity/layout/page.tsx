import type { PageProps } from "~/application/routing";
import { Account } from "~/features/identity/account";
import { Recover, Reset } from "~/features/identity/recovery";
import { Inbox, Login, Register, Verify } from "~/features/identity/screen";
import type { StudentSession } from "~/features/identity/session";
import { useSite } from "~/ui/brand";

import { useSignupNavigation } from "./navigation";
import { entryLead, screenTitle, settingsScreen } from "./route";
import { IdentityPanel } from "./status";

export function Identity({ url: address, data }: PageProps) {
  const site = useSite();
  const state = data as StudentSession;
  const { url, screen, recipient, registered } = useSignupNavigation(
    address,
    state.authenticated,
  );
  const login = state.accessRequired ? "/?conta=entrar" : "/entrar";

  if (settingsScreen(screen)) {
    return <Account initial={state} screen={screen} />;
  }

  if (screen === "cadastro") {
    return <Register state={state} login={login} onRegistered={registered} />;
  }

  if (screen === "confira-email") {
    return <Inbox login={login} recipient={recipient} />;
  }

  if (screen === "verificar") {
    return <Verify login={login} required={state.emailVerificationRequired} />;
  }

  if (screen === "entrar") {
    return (
      <IdentityPanel
        title={screenTitle(screen, site)}
        back="/"
        description={entryLead(site)}
      >
        <Login initial={state} url={url} />
      </IdentityPanel>
    );
  }

  return (
    <IdentityPanel title={screenTitle(screen, site)} back={login}>
      {screen === "recuperar" ? (
        <Recover available={state.passwordRecoveryAvailable} login={login} />
      ) : (
        <Reset available={state.passwordRecoveryAvailable} login={login} />
      )}
    </IdentityPanel>
  );
}
