import { useEffect, useState } from "react";
import { navigate } from "~/features/identity/access";
import { Action, Secret } from "~/features/identity/controls";
import { Code } from "~/features/identity/totp";
import { RecoveryChallenge } from "./challenge";
import { useFragment } from "./token";

export function Reset() {
  const [token, clear] = useFragment();

  return (
    <section className="panel">
      {token === undefined ? (
        <p role="status">Verificando o link…</p>
      ) : token ? (
        <ResetForm
          token={token}
          onComplete={() => {
            clear();
            navigate("/?conta=entrar&senha=alterada");
          }}
        />
      ) : (
        <p>Abra o link de recuperação que você recebeu por e-mail.</p>
      )}
      <a href="/?conta=recuperar">Solicitar outro link</a>
    </section>
  );
}

function ResetForm({ token, onComplete }: { token: string; onComplete: () => void }) {
  const [challenge, setChallenge] = useState<RecoveryChallenge | Error>();

  useEffect(() => {
    if (challenge) {
      return;
    }

    const controller = new AbortController();
    const ready = (value: RecoveryChallenge | Error) => {
      if (!controller.signal.aborted) {
        setChallenge(value);
      }
    };

    RecoveryChallenge.open(token, controller.signal).then(ready, (error: unknown) =>
      ready(
        error instanceof Error
          ? error
          : new Error("Não foi possível verificar o link."),
      ),
    );
    return () => controller.abort();
  }, [token, challenge]);

  if (challenge instanceof Error) {
    return (
      <>
        <p role="alert">{challenge.message}</p>
        <button
          type="button"
          className="button"
          onClick={() => setChallenge(undefined)}
        >
          Tentar novamente
        </button>
      </>
    );
  }

  if (!challenge) {
    return <p role="status">Verificando o link…</p>;
  }

  const passkey = challenge.method === "passkey";

  return (
    <Action
      label={passkey ? "Confirmar com passkey e redefinir senha" : "Redefinir senha"}
      perform={async (form, signal) => {
        await challenge.complete(form, signal);
        if (!signal.aborted) {
          onComplete();
        }
      }}
    >
      <Secret label="Nova senha" creating />
      <p>Use pelo menos 12 caracteres.</p>
      {challenge.method === "totp" && (
        <>
          <p>Confirme a troca com o código do seu aplicativo autenticador.</p>
          <Code />
        </>
      )}
    </Action>
  );
}
