import { useEffect, useState } from "react";
import {
  loadPrivate,
  privateOwner,
  savePrivate,
  subscribePrivate,
} from "../../personal";
import { object, type RecordData } from "./values";

type PersonalCollection = "progress" | "answer" | "essay";
type Saved = { key: string; owner: string; value: RecordData };

export function useSaved(collection: PersonalCollection, id: string) {
  const [saved, setSaved] = useState<Saved>();
  const [error, setError] = useState("");
  const [closed, setClosed] = useState("");
  const key = `${collection}:${id}`;

  useEffect(() => {
    if (!id) {
      return;
    }

    let current = true;
    let owner: string | undefined;
    setError("");
    setClosed("");
    void privateOwner()
      .then(async (profile) => {
        owner = profile;
        const value = await loadPrivate(collection, id, profile);

        if (current) {
          setSaved({ key, owner: profile, value: object(value) });
        }
      })
      .catch(() => {
        if (current) {
          setError("Não foi possível abrir este registro no caderno.");
        }
      });
    const stop = subscribePrivate(() => {
      void privateOwner()
        .then((profile) => {
          if (current && owner && profile !== owner) {
            setClosed(key);
            setSaved(undefined);
            setError("O caderno mudou. Reabra esta página para continuar.");
          }
        })
        .catch(() => {
          if (current) {
            setClosed(key);
            setSaved(undefined);
            setError("Não foi possível verificar qual caderno está aberto.");
          }
        });
    });

    return () => {
      current = false;
      stop();
    };
  }, [collection, id, key]);

  const active = saved?.key === key && closed !== key ? saved : undefined;

  return {
    ready: Boolean(id) && Boolean(active),
    closed: closed === key,
    owner: active?.owner,
    value: active?.value ?? {},
    error,
    async save(value: RecordData) {
      if (!id || !active) {
        return false;
      }

      try {
        await savePrivate(collection, id, value, active.owner);
        setSaved((previous) => (previous === active ? { ...active, value } : previous));
        setError("");

        return true;
      } catch {
        setError("Não foi possível salvar no caderno deste navegador.");

        return false;
      }
    },
  };
}
