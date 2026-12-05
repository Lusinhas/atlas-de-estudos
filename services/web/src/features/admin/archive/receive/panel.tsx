import { type FormEvent, useState } from "react";
import { Button, Section } from "../../../../ui/styles";
import { adminFetch, fault } from "../../client";
import { importQueue } from "./queue";

export function Restore() {
  const [files, setFiles] = useState<File[]>([]);
  const [position, setPosition] = useState(0);
  const [operation, setOperation] = useState("");
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();

  async function restore(event: FormEvent) {
    event.preventDefault();
    setOperation("Conferindo manifestos das partes…");
    setMessage(undefined);

    try {
      const queue = await importQueue(files);

      for (const [index, file] of queue.entries()) {
        if (index < position) {
          continue;
        }
        setOperation(`Importando ${file.name}…`);
        const form = new FormData();
        form.set("file", file, file.name);
        await adminFetch("/import", { method: "POST", body: form });
        setPosition(index + 1);
      }

      setMessage({ text: "Importação concluída." });
    } catch (error) {
      setMessage({ text: fault(error), error: true });
    } finally {
      setOperation("");
    }
  }

  return (
    <Section title="Importar acervo">
      <form className="panel atlas-admin-form" onSubmit={restore}>
        <label className="field">
          Pacote único ou partes numeradas (.tar.gz)
          <input
            type="file"
            accept=".gz,.tgz"
            multiple
            disabled={Boolean(operation)}
            onChange={(event) => {
              setFiles(Array.from(event.currentTarget.files ?? []));
              setPosition(0);
              setMessage(undefined);
            }}
          />
        </label>
        {files.length > 0 && (
          <p>
            {position} de {files.length} partes importadas.
          </p>
        )}
        {operation && <p role="status">{operation}</p>}
        {message && <p role={message.error ? "alert" : "status"}>{message.text}</p>}
        <div>
          <Button
            type="submit"
            disabled={Boolean(operation) || position >= files.length}
          >
            {position > 0 ? "Retomar importação" : "Importar partes selecionadas"}
          </Button>
        </div>
      </form>
    </Section>
  );
}
