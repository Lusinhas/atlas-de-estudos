import { useEffect, useState } from "react";
import { readRecord, saveRecord } from "~/features/notebook/local";

interface Stored {
  version: string;
  passed: boolean;
}

export function useAssessment(id: string, member?: boolean) {
  const [version, setVersion] = useState("");
  const [approved, setApproved] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (member === undefined) {
      return;
    }

    let active = true;

    void lookup(id, member).then((state) => {
      if (!active) {
        return;
      }

      setMissing(state === null);

      if (state) {
        setVersion(state.version);
        setApproved(state.passed);
      }
    });

    return () => {
      active = false;
    };
  }, [id, member]);

  async function pass(current: string, keep: boolean) {
    setVersion(current);

    if (keep) {
      await saveRecord("setting", `assessment:${id}`, {
        version: current,
        passed: true,
      });
    }

    setApproved(true);
  }

  return { version, approved, missing, pass };
}

async function lookup(id: string, member: boolean): Promise<Stored | null | undefined> {
  try {
    const response = await fetch(`/api/assessments/${id}`);

    if (!response.ok) {
      void response.body?.cancel();
      return response.status === 404 ? null : undefined;
    }

    const version: string = (await response.json()).version;
    const stored = member ? await readRecord("setting", `assessment:${id}`) : undefined;

    return { version, passed: stored?.version === version };
  } catch {
    return undefined;
  }
}
