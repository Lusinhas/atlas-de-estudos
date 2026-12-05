import { useEffect, useState } from "react";
import type { Profile } from "../../local/database";
import { legacyLink, profile } from "../../local/profile";
import type { RemoteState } from "../../vault";
import { connect, connected, synchronize } from "../../vault";
import { useLoad, useTask } from "../shared";
export function useSync() {
  const local = useLoad<Profile | undefined>(profile, undefined);
  const [remote, setRemote] = useState<RemoteState>();
  const [previous, setPrevious] = useState(false);
  const task = useTask();
  const linked = !!local.value?.vault;
  useEffect(() => {
    legacyLink()
      .then((value) => setPrevious(!!value))
      .catch(() => {});
  }, []);
  useEffect(() => {
    let active = true;
    if (linked) {
      connected()
        .then(({ client }) => client.current())
        .then((state) => {
          if (active) {
            setRemote(state);
          }
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [linked, local.value]);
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
  return { local, remote, previous, task, linked, act, submit };
}
