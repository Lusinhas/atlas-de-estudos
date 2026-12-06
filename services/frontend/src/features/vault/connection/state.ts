import { useEffect, useState } from "react";
import type { Profile } from "~/features/notebook/database";
import { legacyLink, profile } from "~/features/notebook/profile";
import { type HandleError, useLoad, useTask } from "~/features/notebook/shared";
import type { RemoteState } from "~/features/vault";
import { connect, connected, synchronize } from "~/features/vault";
export function useSync() {
  const local = useLoad<Profile | undefined>(profile, undefined);
  const [remote, setRemote] = useState<RemoteState>();
  const [previous, setPrevious] = useState(false);
  const task = useTask();
  const current = local.value;
  const linked = !!current?.vault;
  useEffect(() => {
    let active = true;
    setPrevious(false);

    if (!linked) {
      legacyLink()
        .then((value) => {
          if (active) {
            setPrevious(!!value);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [linked]);
  useEffect(() => {
    let active = true;

    if (current?.vault) {
      connected()
        .then(({ client }) => client.current())
        .then((state) => {
          if (active && state.vaultId === current.owner) {
            setRemote(state);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [current]);

  const act = (op: () => Promise<void>, message: string, handleError?: HandleError) => {
    void task.run(
      async () => {
        try {
          await op();
        } finally {
          await local.refresh();
        }
      },
      message,
      handleError,
    );
  };
  const submit = (name: string, phrase: string | undefined, handleError: HandleError) =>
    act(
      async () => {
        await connect(name, phrase);
        await synchronize();
      },
      phrase
        ? "Caderno conectado."
        : "Cofre criado. Guarde sua frase de sincronização.",
      handleError,
    );
  const ownRemote = remote?.vaultId === current?.owner ? remote : undefined;

  return { local, remote: ownRemote, previous, task, linked, act, submit };
}
