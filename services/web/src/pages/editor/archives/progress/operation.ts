import { useEffect, useRef, useState } from "react";
import { fault } from "../../resources";

export function useVolumeTask() {
  const current = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [stale, setStale] = useState(false);

  useEffect(() => () => current.current?.abort(), []);

  async function run(operation: (signal: AbortSignal) => Promise<void>) {
    if (current.current) {
      return;
    }

    const controller = new AbortController();
    current.current = controller;
    setBusy(true);
    setMessage("");

    try {
      await operation(controller.signal);
    } catch (error) {
      if (error instanceof Error && "status" in error && error.status === 409) {
        setStale(true);
        setMessage("O acervo mudou. Consulte um novo plano antes de continuar.");
      } else if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        setMessage("Operação interrompida. As partes concluídas foram preservadas.");
      } else {
        setMessage(fault(error));
      }
    } finally {
      current.current = null;
      setBusy(false);
    }
  }

  return {
    busy,
    message,
    stale,
    setMessage,
    run,
    stop: () => current.current?.abort(),
  };
}

export type VolumeTask = ReturnType<typeof useVolumeTask>;
