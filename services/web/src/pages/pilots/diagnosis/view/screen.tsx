import { useState } from "react";

import { useOperation } from "@/data/controls";
import { Button } from "@/ui";
import { FilterResults } from "@/ui/motion";
import { Pilot } from "../../common";
import { usePrivate } from "../../common/private";
import { diagnostic, probes } from "../questions";
import { FollowUp } from "./follow";
import { ProbeStep } from "./probe";

export function Diagnostic({ id }: { id: string }) {
  const state = usePrivate("setting", `diagnostic:${id}`, diagnostic);
  const data = state.value;
  const [value, choose] = useState("");
  const operation = useOperation();
  const probe = probes[data.step];
  const ready = !operation.busy && state.ready;

  const stage = !state.ready
    ? state.failed
      ? "failure"
      : "loading"
    : !data.start
      ? "intro"
      : `${data.step}:${data.phase}:${Boolean(data.followup)}`;

  function save(change: Partial<typeof data>) {
    return operation.run(async () => {
      await state.save({ ...data, ...change });
      choose("");
    });
  }

  function reload() {
    choose("");
    state.reload();
  }

  return (
    <Pilot title="Antes de estudar juros compostos" id="sondagem">
      <FilterResults className="pilotState" selection={stage} resizeOnInteraction>
        {!state.ready ? (
          state.failed ? (
            <Button onClick={reload}>Tentar abrir a sondagem</Button>
          ) : (
            <p role="status">Abrindo a sondagem opcional…</p>
          )
        ) : !data.start ? (
          <>
            <p>
              Descubra, com duas questões, se convém retomar porcentagens ou potências.
            </p>
            <div className="actions">
              <Button
                disabled={!ready}
                onClick={() =>
                  save({ start: new Date().toISOString(), route: "diagnostic" })
                }
              >
                Iniciar sondagem
              </Button>
              <Button
                variant="light"
                disabled={!ready}
                onClick={() =>
                  save({ start: new Date().toISOString(), route: "normal", step: 2 })
                }
              >
                Estudar diretamente
              </Button>
            </div>
          </>
        ) : !probe ? (
          <FollowUp
            start={data.start}
            recorded={data.followup}
            choice={value}
            select={choose}
            disabled={!ready}
            submit={() => save({ followup: value })}
          />
        ) : (
          <ProbeStep
            data={data}
            ready={ready}
            value={value}
            choose={choose}
            save={save}
          />
        )}
        {operation.message && (
          <>
            <p role="alert">{operation.message}</p>
            <Button variant="light" onClick={reload}>
              Carregar andamento do caderno
            </Button>
          </>
        )}
      </FilterResults>
    </Pilot>
  );
}
