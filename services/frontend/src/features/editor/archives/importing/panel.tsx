import { ClientForm } from "@/application/data/browser";
import { Button, Icon } from "@/ui";

import { FilePicker } from "../../transfer/picker";
import { ImportFrame, ImportMessage, PauseImport } from "../feedback";
import { useImport } from "./state";

export function ImportPanel() {
  const task = useImport();

  return (
    <section className="archiveImport">
      <h2>
        <Icon name="exam" />
        Importar pacote
      </h2>
      <p>
        Selecione um pacote, um ZIP de volumes ou as partes numeradas. A importação
        segue a ordem dos volumes e pode ser pausada entre eles.
      </p>
      <div className="importLayout">
        <ImportFrame className="importFrame">
          <ImportForm task={task} />
        </ImportFrame>
        <ImportMessage {...task.notice} />
        <ImportFrame className="importFrame">
          {task.warnings.length > 0 && (
            <details>
              <summary>Avisos da importação ({task.warnings.length})</summary>
              <p className="volumeWarnings">{task.warnings.join("\n")}</p>
            </details>
          )}
        </ImportFrame>
      </div>
    </section>
  );
}

function ImportForm({ task }: { task: ReturnType<typeof useImport> }) {
  const { files, position, busy } = task;
  const next = files[position];

  return (
    <ClientForm className="stack" onSubmit={task.upload}>
      <FilePicker busy={busy} files={files} select={task.select} />
      {files.length > 0 && (
        <label className="volumeProgress">
          <span>
            {position} de {files.length} arquivos importados
          </span>
          <progress value={position} max={files.length} />
        </label>
      )}
      {next && <p className="volumeDetails">{next.name}</p>}
      <div className="actions">
        <Button disabled={busy || !next} type="submit">
          {position && next ? "Continuar importação" : "Importar acervo"}
        </Button>
        <PauseImport busy={busy} pause={task.pauseAfterFile} />
      </div>
    </ClientForm>
  );
}
