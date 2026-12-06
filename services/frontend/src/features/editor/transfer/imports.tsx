import { useRef, useState } from "react";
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

  return (
    <section className="editor-transfer-panel">
      <h2>
        <AtlasIcon name="exam" size={18} /> Importar pacote
      </h2>
      <p>Selecione um pacote, um ZIP de volumes ou as partes numeradas.</p>
      <form
        className="editor-transfer-form"
        method="post"
        onSubmit={(event) => {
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
        }}
      >
        <label>
          Arquivo do acervo
          <span className="editor-transfer-picker">
            <strong>
              <AtlasIcon name="exam" size={16} /> Escolher arquivos
            </strong>
            <small>
              {files.map((file) => file.name).join(", ") ||
                "Nenhum arquivo selecionado"}
            </small>
            <input
              type="file"
              name="file"
              accept=".gz,.tgz,.zip"
              multiple
              required
              disabled={action.pending}
              onChange={(event) => {
                setFiles(Array.from(event.target.files ?? []));
                setCompleted(0);
                setBegan(false);
                batch.current = new ImportBatch();
              }}
            />
          </span>
        </label>
        <button
          ref={control}
          className="button primary"
          data-press
          type="submit"
          disabled={
            action.pending ||
            !files.length ||
            (began && completed === batch.current.total)
          }
        >
          {began && completed < batch.current.total
            ? "Continuar importação"
            : "Importar acervo"}
        </button>
        {began && (
          <div className="editor-transfer-progress" role="status">
            <span key={completed}>
              {completed} de {batch.current.total} volumes importados.
            </span>
            <progress
              aria-label="Volumes importados"
              value={completed}
              max={batch.current.total}
            />
          </div>
        )}
        <Toast {...action.notice} />
      </form>
    </section>
  );
}
