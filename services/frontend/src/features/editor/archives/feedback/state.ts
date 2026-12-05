import { useState } from "react";

type Phase = "checking" | "progress" | "paused" | "done" | "error";

export type ImportNotice = { phase: Phase; text: string; visible: boolean };

export function useImportNotice() {
  const [notice, setNotice] = useState<ImportNotice>({
    phase: "checking",
    text: "",
    visible: false,
  });

  function notify(phase: Phase, text: string) {
    setNotice({ phase, text, visible: true });
  }

  function clear() {
    setNotice((previous) => ({ ...previous, visible: false }));
  }

  return { notice, notify, clear };
}
