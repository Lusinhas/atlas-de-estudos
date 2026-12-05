import { useEffect, useState } from "react";
import type { Profile } from "~/features/notebook/local/database";
import { legacyLink, profile } from "~/features/notebook/local/profile";
import { useLoad, useTask } from "~/features/notebook/screens/shared";
import type { RemoteState } from "~/features/notebook/vault";
import { connect, connected, synchronize } from "~/features/notebook/vault";
export function useSync() {
  const local = useLoad<Profile | undefined>(profile, undefined);
  const [remote, setRemote] = useState<RemoteState>();
  const [previous, setPrevious] = useState(false);
  const task = useTask();
  const current = local.value;
  const linked = !!current?.vault;
  useEffect(() => {
    legacyLink()
      .then((value) => setPrevious(!!value))
      .catch(() => {});
  }, []);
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

  const act = (op: () => Promise<void>, message: string) => {
    void task.run(async () => {
      try {
        await op();
      } finally {
        await local.refresh();
      }
    }, message);
  };
  const submit = (name: string, phrase?: string) =>
    act(
      async () => {
        await connect(name, phrase);
        await synchronize();
      },
      phrase
        ? "Caderno conectado."
        : "Cofre criado. Guarde sua frase de sincronização.",
    );
  const ownRemote = remote?.vaultId === current?.owner ? remote : undefined;

  return { local, remote: ownRemote, previous, task, linked, act, submit };
}
