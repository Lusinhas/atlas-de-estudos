import { useCallback, useState } from "react";
import { useFragment } from "~/features/identity/access";
import {
  RecoveryPending,
  RecoveryProblem,
  RecoveryUnavailable,
} from "~/features/identity/verification";
import { ResetForm } from "./form";

export function Reset({ available }: { available: boolean }) {
  const [blocked, setBlocked] = useState(false);
  const enabled = available && !blocked;
  const [token, clear] = useFragment(enabled);
  const disable = useCallback(() => setBlocked(true), []);

  return (
    <section className="panel verification-panel recovery-reset">
      {!enabled ? (
        <RecoveryUnavailable />
      ) : token === undefined ? (
        <RecoveryPending />
      ) : token ? (
        <ResetForm key={token} token={token} clear={clear} disable={disable} />
      ) : (
        <RecoveryProblem />
      )}
    </section>
  );
}
