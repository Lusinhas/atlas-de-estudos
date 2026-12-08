import { useState } from "react";
import { titles } from "~/features/identity/layout/route";
import { Appearance, Notebook } from "~/features/identity/preferences";
import { Security } from "~/features/identity/security";
import { read, type StudentSession } from "~/features/identity/session";
import { SettingsFrame, SettingsHead } from "~/features/identity/settings";
import { useSite } from "~/ui/brand";
import { Profile } from "./profile";

interface AccountProps {
  initial: StudentSession;
  screen: string;
}

const descriptions: Record<string, (name: string) => string> = {
  conta: (name) => `Os dados que identificam a sua conta no ${name}.`,
  "conta/seguranca": () =>
    "A senha, a verificação em duas etapas e a recuperação do acesso.",
  "conta/aparencia": (name) => `Como o ${name} aparece neste aparelho.`,
  "conta/caderno": () =>
    "As anotações e os registros de estudo guardados na sua conta.",
};

export function Account({ initial, screen }: AccountProps) {
  const { shortName } = useSite();
  const [state, update] = useState(initial);

  function refresh() {
    void read<StudentSession>("session")
      .then(update)
      .catch(() => location.reload());
  }

  return (
    <SettingsFrame>
      <SettingsHead
        title={titles[screen]}
        description={descriptions[screen]?.(shortName)}
        titleId="identity-title"
      />
      {screen === "conta" && <Profile state={state} update={update} />}
      {screen === "conta/seguranca" && <Security state={state} refresh={refresh} />}
      {screen === "conta/aparencia" && <Appearance />}
      {screen === "conta/caderno" && <Notebook />}
    </SettingsFrame>
  );
}
