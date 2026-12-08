import { useEffect, useState } from "react";
import { followRecords, readRecord, saveRecord } from "~/features/notebook/local";

interface Stored {
  version: string;
  passed: boolean;
}

type Published = string | null | undefined;

export function useAssessment(id: string, member?: boolean) {
  const [version, setVersion] = useState("");
  const [approved, setApproved] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (member === undefined) {
      return;
    }

    const published = lookup(id);

    return followRecords(
      () => compare(published, id, member),
      (state) => {
        setMissing(state === null);

        if (state) {
          setVersion(state.version);
          setApproved(state.passed);
        }
      },
    );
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

async function lookup(id: string): Promise<Published> {
  try {
    const response = await fetch(`/api/assessments/${id}`);

    if (!response.ok) {
      void response.body?.cancel();
      return response.status === 404 ? null : undefined;
    }

    return (await response.json()).version;
  } catch {
    return undefined;
  }
}

async function compare(
  published: Promise<Published>,
  id: string,
  member: boolean,
): Promise<Stored | null | undefined> {
  const version = await published;

  if (typeof version !== "string") {
    return version;
  }

  try {
    const stored = member ? await readRecord("setting", `assessment:${id}`) : undefined;

    return { version, passed: stored?.version === version };
  } catch {
    return undefined;
  }
}
