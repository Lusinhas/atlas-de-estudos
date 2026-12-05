import { hasRewriteConnection, restoreRewriteConnection } from "@atlas/notebook";
import { useEffect, useState } from "react";

import { Button, Panel } from "@/ui";
import type { Operation } from "../devices/screen";

export function Reconnect({ operation }: { operation: Operation }) {
  const [available, show] = useState(false);

  useEffect(() => {
    let alive = true;

    void hasRewriteConnection()
      .then((ready) => {
        if (alive) {
          show(ready);
        }
      })
      .catch(() => undefined);

    return () => {
      alive = false;
    };
  }, []);

  return available ? (
    <Panel className="stack">
      <h3>Vínculo de sincronização anterior</h3>
      <Button
        disabled={operation.busy}
        onClick={() =>
          operation.run(
            restoreRewriteConnection,
            "Vínculo de sincronização restaurado.",
          )
        }
      >
        Restaurar vínculo deste navegador
      </Button>
    </Panel>
  ) : null;
}
