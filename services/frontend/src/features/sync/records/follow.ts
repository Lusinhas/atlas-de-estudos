import { useEffect, useState } from "react";
import { followRecords } from "./pull";

type Loaded<T> = { value: T } | { error: string };

export interface Texts {
  text: string;
  saved: string | null;
  conflict?: boolean;
}

export function useRecords<T>(reader: () => Promise<T>, initial: T) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = (): Promise<Loaded<T>> =>
      reader().then(
        (result) => ({ value: result }),
        (cause: unknown) => ({ error: failure(cause) }),
      );

    return followRecords(load, (loaded) => {
      if ("error" in loaded) {
        setError(loaded.error);
      } else {
        setValue(loaded.value);
        setError("");
      }
    });
  }, [reader]);

  return { value, error };
}

function failure(cause: unknown) {
  return cause instanceof Error ? cause.message : "Erro ao abrir o caderno.";
}

export function mergeText<T extends Texts>(current: T, incoming: string): T {
  if (incoming === current.saved) {
    return current;
  }

  if (current.saved === null || current.text === current.saved) {
    return { ...current, text: incoming, saved: incoming, conflict: false };
  }

  if (incoming === current.text) {
    return { ...current, saved: incoming, conflict: false };
  }

  return { ...current, conflict: true };
}
