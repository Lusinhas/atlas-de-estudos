import { useRef, useState } from "react";
import { useAction } from "~/features/editor/session";
import { Toast } from "~/ui/elements";
import { ImportBatch, sendVolume } from "./upload";

export function Imports({ token }: { token: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [completed, setCompleted] = useState(0);
  const [began, setBegan] = useState(false);
  const batch = useRef(new ImportBatch());
  const action = useAction();

  return (
    <>
      <h2>Importar acervo</h2>
      <form
        className="editor-form panel"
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
          Pacote único ou partes numeradas (.tar.gz)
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
        </label>
        <button
          className="button primary"
          type="submit"
          disabled={
            action.pending ||
            !files.length ||
            (began && completed === batch.current.total)
          }
        >
          {began && completed < batch.current.total
            ? "Continuar importação"
            : "Importar partes selecionadas"}
        </button>
        {began && (
          <p>
            {completed} de {batch.current.total} volumes importados.
          </p>
        )}
        <Toast {...action.notice} />
      </form>
    </>
  );
}
