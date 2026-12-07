import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";

type Notice = { message: string; tone: "error" | "success" };

export type Failure = { message: string };

export type Perform = (
  data: FormData,
  signal: AbortSignal,
) => Promise<void> | Promise<string>;

export function useSubmission(
  perform: Perform,
  disabled: boolean,
  onBusy?: (busy: boolean) => void,
) {
  const active = useRef<AbortController | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>();
  const [error, setError] = useState<Failure>();
  const clear = useCallback(() => setNotice(undefined), []);

  useEffect(() => {
    setReady(true);
    return () => active.current?.abort();
  }, []);

  async function commit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || active.current) {
      return;
    }

    const data = new FormData(event.currentTarget);
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    onBusy?.(true);
    setNotice(undefined);
    setError(undefined);

    try {
      const message = await perform(data, controller.signal);
      if (message && !controller.signal.aborted) {
        setNotice({ message, tone: "success" });
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        const message = failure(cause);
        setNotice({ message, tone: "error" });
        setError({ message });
      }
    } finally {
      active.current = null;
      onBusy?.(false);
      if (!controller.signal.aborted) {
        setBusy(false);
      }
    }
  }

  return { ready, busy, notice, error, commit, clear };
}

function failure(cause: unknown) {
  return cause instanceof Error
    ? cause.message
    : "Não foi possível confirmar esta ação.";
}
