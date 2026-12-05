import { useEffect, useState } from "react";
import { navigate } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
import {
  RecoveryFields,
  RecoveryPending,
  RecoveryProblem,
} from "~/features/identity/verification";
import { invalidLink, RecoveryChallenge } from "./challenge";
import { recoveryLink } from "./request";
import { useFragment } from "./token";

export function Reset() {
  const [token, clear] = useFragment();

  return (
    <section className="panel verification-panel recovery-reset">
      {token === undefined ? (
        <RecoveryPending />
      ) : token ? (
        <ResetForm key={token} token={token} clear={clear} />
      ) : (
        <RecoveryProblem />
      )}
    </section>
  );
}

function ResetForm({ token, clear }: { token: string; clear: () => void }) {
  const [challenge, setChallenge] = useState<RecoveryChallenge | "temporary">();

  useEffect(() => {
    if (challenge) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    RecoveryChallenge.open(token, signal).then(
      (value) => {
        if (!signal.aborted) {
          setChallenge(value);
        }
      },
      (error: unknown) => {
        if (signal.aborted) {
          return;
        }

        if (invalidLink(error)) {
          clear();
        } else {
          setChallenge("temporary");
        }
      },
    );
    return () => controller.abort();
  }, [token, challenge, clear]);

  if (!challenge || challenge === "temporary") {
    return challenge ? (
      <RecoveryProblem retry={() => setChallenge(undefined)} />
    ) : (
      <RecoveryPending />
    );
  }

  const complete = async (form: FormData, signal: AbortSignal) => {
    try {
      await challenge.complete(form, signal);

      if (!signal.aborted) {
        clear();
        navigate("/?conta=entrar&senha=alterada");
      }
    } catch (error) {
      if (!invalidLink(error)) {
        throw error;
      }

      if (!signal.aborted) {
        clear();
      }
    }
  };

  return (
    <>
      <Action
        label={
          challenge.method === "passkey" ? "Redefinir com passkey" : "Redefinir senha"
        }
        perform={complete}
      >
        <RecoveryFields method={challenge.method} />
      </Action>
      <a className="recovery-other" href={recoveryLink}>
        Solicitar outro link
      </a>
    </>
  );
}
