import { useEffect, useRef, useState } from "react";
import { swapView } from "~/ui/motion";
import { circuits, record, type Trial } from "./circuits";

export type Lab = ReturnType<typeof useExperiment>;

export function useExperiment(id: string, round: number, arrived: boolean) {
  const base = circuits[round];
  const [trial, setTrial] = useState<Trial>({
    prediction: "",
    volts: base.volts,
    ohms: base.ohms,
    reason: "",
  });
  const [tested, test] = useState(false);
  const [compared, compare] = useState(false);
  const [error, setError] = useState("");
  const body = useRef<HTMLDivElement>(null);
  const change = (next: Partial<Trial>) => setTrial((state) => ({ ...state, ...next }));

  useEffect(() => {
    if (arrived) {
      body.current?.focus();
    }
  }, [arrived]);

  async function save() {
    try {
      await record(id, round, trial);
      setError("");
      compare(true);
      body.current?.focus();
    } catch {
      setError("Não foi possível guardar a experiência. Tente novamente.");
    }
  }

  function run() {
    body.current?.focus();
    void swapView(body.current ?? [], () => {
      test(true);
      change({ volts: base.final[0], ohms: base.final[1] });
    });
  }

  return {
    base,
    body,
    trial,
    change,
    tested,
    compared,
    error,
    save,
    run,
    dismiss: () => setError(""),
  };
}
