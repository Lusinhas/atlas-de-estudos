import { useCallback, useState } from "react";
import {
  RecoveryPending,
  RecoveryProblem,
  RecoveryUnavailable,
} from "~/features/factors/verification";
import { useFragment } from "~/features/identity/access";
import { titles } from "~/features/identity/layout/route";
import { IdentityPanel } from "~/features/identity/layout/status";

import { ResetForm } from "./form";

interface StageProps {
  token?: string;
  clear: () => void;
  disable: () => void;
}

export function Reset({ available, login }: { available: boolean; login: string }) {
  const [blocked, setBlocked] = useState(false);
  const enabled = available && !blocked;
  const [token, clear] = useFragment(enabled);
  const disable = useCallback(() => setBlocked(true), []);

  return (
    <IdentityPanel
      icon="key"
      title={titles.redefinir}
      back={enabled ? login : undefined}
    >
      {enabled ? (
        <Stage token={token} clear={clear} disable={disable} />
      ) : (
        <RecoveryUnavailable login={login} />
      )}
    </IdentityPanel>
  );
}

function Stage({ token, clear, disable }: StageProps) {
  if (token === undefined) {
    return <RecoveryPending />;
  }

  return token ? (
    <ResetForm key={token} token={token} clear={clear} disable={disable} />
  ) : (
    <RecoveryProblem />
  );
}
