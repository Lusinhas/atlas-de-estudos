import { useEffect, useRef, useState } from "react";
import {
  download,
  localPackets,
  type Packet,
  prepare,
  removePacket,
  type SavedPacket,
} from "../data";

export function useShelf() {
  const [saved, list] = useState<SavedPacket[]>();
  const [selection, select] = useState<Packet>();
  const [busy, wait] = useState(false);
  const [notice, report] = useState("");
  const active = useRef<AbortController | null>(null);
  const refresh = () => localPackets().then(list);

  useEffect(() => {
    let mounted = true;
    void localPackets().then(
      (items) => {
        if (mounted) {
          list(items);
        }
      },
      () => {
        if (mounted) {
          report("Não foi possível consultar as aulas baixadas.");
        }
      },
    );

    return () => {
      mounted = false;
      active.current?.abort();
    };
  }, []);

  async function run(operation: (signal: AbortSignal) => Promise<void>) {
    if (active.current) {
      return;
    }
    const request = new AbortController();
    active.current = request;
    wait(true);
    report("");

    try {
      await operation(request.signal);
    } catch (error) {
      if (!request.signal.aborted) {
        report(
          error instanceof Error
            ? error.message
            : "Não foi possível concluir a operação.",
        );
      }
    } finally {
      active.current = null;
      if (!request.signal.aborted) {
        wait(false);
      }
    }
  }

  function inspect(id: string) {
    select(undefined);

    return run(async (signal) => select(await prepare(id, signal)));
  }

  function confirm() {
    if (!selection) {
      return;
    }

    return run(async (signal) => {
      await download(selection, signal);
      await refresh();
      select(undefined);
      report("Aula pronta para estudar sem rede.");
    });
  }

  function remove(id: string) {
    return run(async () => {
      await removePacket(id);
      await refresh();
      report("Material baixado removido.");
    });
  }

  return { saved, selection, busy, notice, inspect, confirm, remove };
}
