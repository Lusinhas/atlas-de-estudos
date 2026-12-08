import { useCallback, useState } from "react";
import { useFragment } from "~/features/identity/access";
import {
  RecoveryPending,
  RecoveryProblem,
  RecoveryUnavailable,
} from "~/features/identity/verification";

import { ResetForm } from "./form";

export function Reset({ available, login }: { available: boolean; login: string }) {
  const [blocked, setBlocked] = useState(false);
  const enabled = available && !blocked;
  const [token, clear] = useFragment(enabled);
  const disable = useCallback(() => setBlocked(true), []);

  if (!enabled) {
    return <RecoveryUnavailable login={login} />;
  }

  if (token === undefined) {
    return <RecoveryPending />;
  }

  return token ? (
    <ResetForm key={token} token={token} clear={clear} disable={disable} />
  ) : (
    <RecoveryProblem />
  );
}
