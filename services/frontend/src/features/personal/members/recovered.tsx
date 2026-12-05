import { openLocalNotebook } from "@atlas/notebook";

import { Button, Panel, Section } from "@/ui";
import type { Operation, Vault } from "../devices/screen";

export function LocalCopies({
  copies,
  operation,
}: {
  copies: Vault["localNotebooks"];
  operation: Operation;
}) {
  if (!copies.length) {
    return null;
  }

  const format = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "medium",
  });

  return (
    <Section title="Cadernos neste navegador">
      <div className="grid">
        {copies.map((copy) => {
          const title = copy.recovered
            ? `Caderno recuperado · ${copy.id.slice(-6)}`
            : copy.deletedAt
              ? `Cofre excluído em ${format.format(new Date(copy.deletedAt))}`
              : "Caderno offline";

          return (
            <Panel key={copy.id} className="stack">
              <h3>{title}</h3>
              {copy.active ? (
                <p>Caderno em uso</p>
              ) : (
                <Button
                  disabled={operation.busy}
                  onClick={() =>
                    operation.run(
                      () => openLocalNotebook(copy.id),
                      "Caderno local aberto.",
                    )
                  }
                >
                  Abrir caderno local
                </Button>
              )}
            </Panel>
          );
        })}
      </div>
    </Section>
  );
}
