import { lazy, Suspense, useEffect, useState } from "react";
import { entryLead, screenTitle, titles } from "~/features/identity/layout/route";
import { IdentityPanel } from "~/features/identity/layout/status";
import { Recover } from "~/features/identity/recovery";
import { Inbox, Login, Register } from "~/features/identity/screen";
import type { StudentSession } from "~/features/identity/session";
import { useSite } from "~/ui/brand";
import { arrival, type Step, safeNext, withStep } from "./links";

interface StepsProps {
  step: Step;
  session: StudentSession;
}

const login = "/?acesso=entrar";

const StaffPanel = lazy(async () => {
  const { StaffPanel } = await import("~/features/editor/account");

  return { default: StaffPanel };
});

export function Steps({ step, session }: StepsProps) {
  const site = useSite();
  const url = new URL(location.href);
  const target = arrival(url, session.accessRequired);
  const staff = safeNext(url.searchParams.get("next"), url.origin) ?? "/admin";

  if (step === "cadastro" || step === "confirmacao") {
    return <Enrollment session={session} sent={step === "confirmacao"} />;
  }

  if (step === "recuperar") {
    return (
      <IdentityPanel title={titles.recuperar} back={login}>
        <Recover available={session.passwordRecoveryAvailable} login={login} />
      </IdentityPanel>
    );
  }

  if (step === "equipe" && !session.accessRequired) {
    return <Staff target={staff} />;
  }

  return (
    <IdentityPanel title={screenTitle("entrar", site)} description={entryLead(site)}>
      <Login initial={session} url={url} target={step === "equipe" ? staff : target} />
    </IdentityPanel>
  );
}

function Enrollment({ session, sent }: { session: StudentSession; sent: boolean }) {
  const [recipient, setRecipient] = useState<string>();

  function registered(email: string) {
    const url = new URL(location.href);
    const next = safeNext(url.searchParams.get("next"), url.origin);
    history.replaceState(history.state, "", withStep(url, "confirmacao", next));
    setRecipient(email);
  }

  return sent || recipient ? (
    <Inbox login={login} recipient={recipient} />
  ) : (
    <Register state={session} login={login} onRegistered={registered} />
  );
}

function Staff({ target }: { target: string }) {
  useEffect(() => {
    void fetch("/api/admin/me", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.ok && location.assign("/admin"))
      .catch(() => undefined);
  }, []);

  return (
    <Suspense fallback={<Waiting />}>
      <StaffPanel done={() => location.assign(target)} />
    </Suspense>
  );
}

export function Waiting() {
  return (
    <div className="identity-card access-panel" aria-busy="true">
      <span className="skeleton" />
      <span className="skeleton" />
      <p className="visually-hidden" role="status">
        Carregando o acesso…
      </p>
    </div>
  );
}
