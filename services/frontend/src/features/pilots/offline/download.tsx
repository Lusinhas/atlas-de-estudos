import { useState } from "react";
import { useOperation } from "@/application/data/controls";
import type { OfflinePlan } from "@/application/data/offline";
import { BusyLabel, Button, OperationNotice, Section } from "@/ui";
import type { Downloadable } from "../../personal/offline";
import { storageSize } from "./format";

interface Props {
  items: Downloadable[];
  selected?: string;
  failed?: boolean;
  retrying?: boolean;
  retry?(): void;
  saved(): void;
}

export function Download({ items, selected, failed, retrying, retry, saved }: Props) {
  const [id, choose] = useState(selected ?? items[0]?.id ?? "");
  const [plan, estimate] = useState<OfflinePlan>();
  const operation = useOperation();

  async function prepare() {
    const { prepareOffline } = await import("@/application/data/offline");
    estimate(await prepareOffline(id));
  }

  async function download() {
    if (!plan) {
      return;
    }

    const { saveOffline } = await import("@/application/data/offline");
    await saveOffline(plan);
    estimate(undefined);
    saved();
  }

  if (!items.length) {
    return (
      <Section title="Baixar um conjunto">
        {failed ? (
          <>
            <p role="status">Não foi possível consultar o catálogo de conjuntos.</p>
            <Button variant="light" onClick={retry} disabled={retrying}>
              {retrying ? "Consultando…" : "Tentar novamente"}
            </Button>
          </>
        ) : (
          <p role="status">Nenhum conjunto está disponível para baixar.</p>
        )}
      </Section>
    );
  }

  return (
    <Section title="Baixar um conjunto">
      <div className="downloadPlan">
        <label className="field">
          Aula disponível
          <select
            value={id}
            disabled={operation.busy}
            onChange={(event) => {
              choose(event.target.value);
              estimate(undefined);
            }}
          >
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} · {item.readingMinutes} min
              </option>
            ))}
          </select>
        </label>
        {plan ? (
          <>
            <p>
              {plan.title} · 5 questões · {plan.figures} figuras ·{" "}
              {storageSize(plan.bytes + plan.readerBytes)}
            </p>
            <Button
              disabled={operation.busy}
              onClick={() =>
                operation.run(download, "Conjunto salvo para uso sem rede.")
              }
            >
              <BusyLabel
                busy={operation.busy}
                working="Baixando…"
                idle="Confirmar download"
              />
            </Button>
          </>
        ) : (
          <Button
            disabled={!id || operation.busy}
            onClick={() => operation.run(prepare)}
          >
            <BusyLabel
              busy={operation.busy}
              working="Calculando…"
              idle="Consultar tamanho"
            />
          </Button>
        )}
        <OperationNotice message={operation.message} />
      </div>
    </Section>
  );
}
