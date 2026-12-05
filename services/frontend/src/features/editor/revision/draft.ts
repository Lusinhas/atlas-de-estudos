import { useState } from "react";
import { type Row, request } from "~/features/editor/session";

export function useDraft(initial?: Row) {
  const [baseline, setBaseline] = useState(initial);
  const [fields, setFields] = useState(initial);
  const [remote, setRemote] = useState<Row>();
  const [version, setVersion] = useState(0);

  function replace(record: Row, local: Row = {}) {
    setBaseline(record);
    setFields({ ...record, ...local });
    setRemote(undefined);
    setVersion((v) => v + 1);
  }

  async function save(path: string, token: string, changes: Row) {
    try {
      const result = await request(path, initial ? "PUT" : "POST", token, {
        ...changes,
        revision: baseline?.revision,
      });
      replace(result.item);

      return result;
    } catch (error) {
      if ((error as { status?: number })?.status === 409 && initial) {
        const latest = await request(path, "GET", token);
        setRemote(latest.item);
      }

      throw error;
    }
  }

  function reconcile(local: Row) {
    if (remote) {
      replace(remote, local);
    }
  }

  return { fields, baseline, remote, version, save, reconcile };
}
