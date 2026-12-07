import { type FormEvent, useId, useRef, useState } from "react";
import { Progress } from "~/features/editor/controls";
import { useAction } from "~/features/editor/session";
import { AtlasIcon, Toast, usePress } from "~/ui/elements";
import { ImportBatch, sendVolume } from "./upload";

export function Imports({ token }: { token: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [completed, setCompleted] = useState(0);
  const [began, setBegan] = useState(false);
  const batch = useRef(new ImportBatch());
  const control = usePress<HTMLButtonElement>(true);
  const action = useAction();
  const id = useId();
  const total = batch.current.total;
  const names = files.map((file) => file.name).join(", ");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    action.run(async () => {
      if (!began) {
        await batch.current.prepare(files);
        setBegan(true);
      }

      await batch.current.resume(
        (file) => sendVolume(file, token),
        () => setCompleted(batch.current.completed),
      );

      return "Pacote importado.";
    });
  }

  function choose(list: FileList | null) {
    setFiles(Array.from(list ?? []));
    setCompleted(0);
    setBegan(false);
    batch.current = new ImportBatch();
  }

  return (
    <section className="window editor-transfer-panel" aria-labelledby={`${id}-title`}>
      <h2 className="window-title" id={`${id}-title`}>
        <AtlasIcon name="externalFile" size={16} />
        Importar pacote
      </h2>
      <div className="window-body">
        <p>Selecione um pacote, um ZIP de volumes ou as partes numeradas.</p>
        <form
          className="editor-form editor-transfer-form"
          method="post"
          onSubmit={submit}
        >
          <label
            className="editor-transfer-picker"
            data-filled={names ? "" : undefined}
          >
            <span className="label">Arquivo do acervo</span>
            <strong>
              <AtlasIcon name="externalFile" size={16} />
              Escolher arquivos
            </strong>
            <small>{names || "Nenhum arquivo selecionado"}</small>
            <input
              type="file"
              name="file"
              accept=".gz,.tgz,.zip"
              multiple
              required
              disabled={action.pending}
              onChange={(event) => choose(event.target.files)}
            />
          </label>
          <button
            ref={control}
            className="button primary"
            data-press
            type="submit"
            disabled={action.pending || !files.length || (began && completed === total)}
          >
            {began && completed < total ? "Continuar importação" : "Importar acervo"}
          </button>
          {began && (
            <Progress
              value={completed}
              total={total}
              label="Volumes importados"
              summary={`${completed} de ${total} volumes importados.`}
            />
          )}
          <Toast {...action.notice} />
        </form>
      </div>
    </section>
  );
}
