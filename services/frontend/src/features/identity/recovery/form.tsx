import { useEffect, useState } from "react";
import {
  RecoveryFields,
  RecoveryPending,
  RecoveryProblem,
} from "~/features/factors/verification";
import { navigate } from "~/features/identity/access";
import { Action } from "~/features/identity/controls";
import { invalidLink, RecoveryChallenge } from "./challenge";
import { recoveryLink, recoveryUnavailable } from "./request";

export function ResetForm({
  token,
  clear,
  disable,
}: {
  token: string;
  clear: () => void;
  disable: () => void;
}) {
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

        if (recoveryUnavailable(error)) {
          disable();
        } else if (invalidLink(error)) {
          clear();
        } else {
          setChallenge("temporary");
        }
      },
    );
    return () => controller.abort();
  }, [token, challenge, clear, disable]);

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
        navigate("/?acesso=entrar&senha=alterada");
      }
    } catch (error) {
      if (recoveryUnavailable(error) && !signal.aborted) {
        disable();
        return;
      }

      if (!invalidLink(error)) {
        throw error;
      }

      if (!signal.aborted) {
        clear();
      }
    }
  };

  const label =
    challenge.method === "passkey"
      ? "Redefinir com chave de acesso"
      : "Redefinir senha";

  return (
    <>
      <Action label={label} perform={complete} className="identity-form">
        <RecoveryFields method={challenge.method} />
      </Action>
      <p className="identity-switch">
        <a href={recoveryLink}>Solicitar outro link</a>
      </p>
    </>
  );
}
