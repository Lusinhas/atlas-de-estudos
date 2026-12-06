import { useCallback, useEffect, useState } from "react";

export function useTask() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const run = async (operation: () => Promise<void>, success = "") => {
    setBusy(true);
    setMessage("");

    try {
      await operation();
      setMessage(success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Tente novamente.");
    } finally {
      setBusy(false);
    }
  };

  return { busy, message, run };
}

export function useLoad<T>(reader: () => Promise<T>, initial: T) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      setValue(await reader());
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Erro ao abrir o caderno.");
    }
  }, [reader]);
  useEffect(() => {
    void refresh();
    window.addEventListener("atlas-notebook", refresh);

    return () => window.removeEventListener("atlas-notebook", refresh);
  }, [refresh]);

  return { value, refresh, error };
}

export function Notice({ text }: { text: string }) {
  return text ? (
    <p role="status" className="nb-notice">
      {text}
    </p>
  ) : null;
}

export function href(value: unknown) {
  return typeof value === "string" &&
    /^\/(?![\\/])/.test(value) &&
    !/[\t\n\r]/.test(value)
    ? value
    : undefined;
}
