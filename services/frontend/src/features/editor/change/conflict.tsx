import { Button, Panel } from "@/ui";

import type { DeskItem } from "../access";

export function Conflict({
  consult,
  review,
  rebase,
  busy,
}: {
  consult: () => Promise<void>;
  review?: DeskItem;
  rebase: () => void;
  busy: boolean;
}) {
  return (
    <Panel>
      <p role="alert">O registro mudou. Seu rascunho continua disponível.</p>
      <div className="actions">
        <Button
          type="button"
          onClick={() => void consult()}
          disabled={busy}
          variant="light"
        >
          Consultar versão atual
        </Button>
        {review && (
          <Button type="button" onClick={rebase} variant="light">
            Usar a versão atual como base
          </Button>
        )}
      </div>
      {review && (
        <p>
          Versão atual:{" "}
          {String(review.title ?? review.theme ?? review.number ?? review.id)}
        </p>
      )}
    </Panel>
  );
}
