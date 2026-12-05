import { useOperation } from "@/application/data/controls";
import { Button, OperationNotice } from "@/ui";
import { FilterResults } from "@/ui/motion";
import { Pilot } from "../../common";
import { usePrivate } from "../../common/private";
import { type Model, marked, revision, type Versions } from "../text";
import { Marking } from "./marking";
import { Rewriting } from "./rewriting";

interface Props {
  id: string;
  href: string;
  title: string;
  model: Model;
}

export function Workshop({ id, href, title, model }: Props) {
  const state = usePrivate("essay", `competencia3:${id}`, revision);
  const operation = useOperation();
  const data = state.value;
  const valid = marked(data.original, data.thesis, data.evidence);

  const edit = (field: keyof Versions, value: string) =>
    state.edit({ ...data, [field]: value });

  const save = () =>
    state.save({
      ...data,
      title: `Reescrita · ${title}`,
      href: `${href}#oficina`,
      text: data.second || data.original,
    });

  return (
    <Pilot title="Oficina de reescrita · Competência III" id="oficina">
      <p>
        Escolha um parágrafo argumentativo para trabalhar a relação entre tese e
        evidência.
      </p>
      <FilterResults
        className="pilotState"
        selection={state.ready ? "ready" : state.failed ? "failed" : "loading"}
      >
        {!state.ready ? (
          state.failed ? (
            <Button onClick={state.reload}>Tentar carregar as versões</Button>
          ) : (
            <p role="status">Consultando o caderno…</p>
          )
        ) : (
          <>
            <Marking data={data} edit={edit} />
            <FilterResults
              className="pilotState workshopStep"
              selection={valid ? "rewrite" : "mark"}
            >
              {valid ? (
                <Rewriting data={data} edit={edit} model={model} />
              ) : (
                data.thesis &&
                data.evidence && (
                  <p role="status">
                    Marque dois trechos diferentes que estejam no parágrafo original.
                  </p>
                )
              )}
            </FilterResults>
            <Button
              disabled={operation.busy || !data.original.trim()}
              onClick={() => operation.run(save, "Versões salvas no caderno.")}
            >
              Salvar versões no caderno
            </Button>
            <OperationNotice message={operation.message} />
            {operation.message &&
              operation.message !== "Versões salvas no caderno." && (
                <Button variant="light" onClick={state.reload}>
                  Carregar a versão do caderno
                </Button>
              )}
          </>
        )}
      </FilterResults>
    </Pilot>
  );
}
