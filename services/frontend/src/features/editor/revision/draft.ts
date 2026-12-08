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
    const method = initial ? "PUT" : "POST";
    const body = { ...changes, revision: baseline?.revision };
    const result = await request(path, method, token, body).catch((error) =>
      conflict(error, path, token),
    );
    replace(result.item);

    return result;
  }

  async function remove(path: string, token: string) {
    const revision = new URLSearchParams({
      revision: String(baseline?.revision ?? ""),
    });

    await request(`${path}?${revision}`, "DELETE", token).catch((error) =>
      conflict(error, path, token),
    );
  }

  async function conflict(error: unknown, path: string, token: string): Promise<never> {
    if ((error as { status?: number })?.status === 409 && initial) {
      const latest = await request(path, "GET", token);

      if (latest.item?.revision !== baseline?.revision) {
        setRemote(latest.item);
      }
    }

    throw error;
  }

  function reconcile(local: Row) {
    if (remote) {
      replace(remote, local);
    }
  }

  return { fields, baseline, remote, version, save, remove, reconcile };
}
