import { useEffect, useRef, useState } from "react";
import { readRecord, saveRecord } from "~/features/notebook/local";
import { swapView } from "~/ui/motion";
import { signedIn } from "~/ui/session";

export type Probe = ReturnType<typeof useProbe>;

const week = 7 * 86400000;

export function useProbe(id: string) {
  const [step, advance] = useState(-1);
  const [choice, choose] = useState(-1);
  const [hint, explain] = useState(false);
  const [date, setDate] = useState(0);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!signedIn()) {
      return;
    }

    readRecord("setting", `diagnostic:${id}`)
      .then((v) => {
        const time = Number(v?.due);

        if (time > 0) {
          setDate(time);
          advance(Date.now() >= time ? 4 : 5);
        }
      })
      .catch(() => {});
  }, [id]);

  function move(n: number) {
    body.current?.focus();
    void swapView(body.current ?? [], () => {
      choose(-1);
      explain(false);
      advance(n);
    });
  }

  async function check() {
    if (choice !== 1) {
      body.current?.focus();
      void swapView(body.current ?? [], () => explain(true));
      return;
    }

    if (step === 0 || step === 2) {
      move(1);
      return;
    }

    const due = step === 4 ? Number.MAX_SAFE_INTEGER : Date.now() + week;

    if (signedIn()) {
      await saveRecord("setting", `diagnostic:${id}`, { due });
    }

    setDate(due);
    move(5);
  }

  return { step, choice, choose, hint, date, body, move, check };
}
