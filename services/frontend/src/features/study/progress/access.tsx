import { useEffect, useState } from "react";
import { Icon } from "~/ui/elements";
import { signedIn } from "~/ui/session";

interface SignInProps {
  label: string;
  quiet?: boolean;
}

export const visitorNote = "Entre para guardar seu progresso no caderno.";

export function useMember() {
  const [member, setMember] = useState<boolean>();

  useEffect(() => {
    const read = () => setMember(signedIn());

    read();
    window.addEventListener("atlas-session", read);

    return () => window.removeEventListener("atlas-session", read);
  }, []);

  return member;
}

export function SignIn({ label, quiet }: SignInProps) {
  const [href, setHref] = useState("/?acesso=entrar");

  useEffect(() => {
    const next = `${location.pathname}${location.search}`;

    setHref(`/?${new URLSearchParams({ acesso: "entrar", next })}`);
  }, []);

  return (
    <a
      className={quiet ? "button quiet small st-signin" : "button st-signin"}
      href={href}
    >
      <Icon name="login" size={16} />
      {label}
    </a>
  );
}

export function PendingAction() {
  return (
    <span className="button st-resume" data-pending="" aria-busy="true">
      <span className="skeleton" aria-hidden="true" />
      <span className="visually-hidden">Carregando o progresso…</span>
    </span>
  );
}
