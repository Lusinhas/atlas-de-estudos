import { useRef, useState } from "react";

export function useOperation() {
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function run(action: () => Promise<void>, success = "") {
    if (pending.current) {
      return;
    }

    pending.current = true;
    setBusy(true);
    setMessage("");

    try {
      await action();
      setMessage(success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "A operação falhou.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return { busy, message, run, clear: () => setMessage("") };
}
