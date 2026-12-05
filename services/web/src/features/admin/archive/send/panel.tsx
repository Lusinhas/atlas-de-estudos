import { useState } from "react";
import { Button, Section } from "../../../../ui/styles";
import { adminFetch, adminJson, fault } from "../../client";
import { downloadBlob, partFilename } from "./download";

type Part = { filename: string; url: string; bytes: number; count: number };
type Plan = { revision: string; parts: Part[] };

export function Backup() {
  const [plan, setPlan] = useState<Plan>();
  const [operation, setOperation] = useState("");
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();

  async function run(label: string, task: () => Promise<void>) {
    setOperation(label);
    setMessage(undefined);
    try {
      await task();
    } catch (error) {
      setMessage({ text: fault(error), error: true });
    } finally {
      setOperation("");
    }
  }

  function prepare() {
    setPlan(undefined);
    return run("Preparando exportação…", async () => {
      const response = await adminJson<Plan>("/export/plan");
      if (!Array.isArray(response.parts)) {
        throw new Error("A API devolveu um plano inválido.");
      }

      setPlan(response);
    });
  }

  function download(part: Part) {
    return run(`Baixando ${part.filename}…`, async () => {
      if (
        !partFilename(part.filename) ||
        !part.url.startsWith("/api/admin/export/part?")
      ) {
        throw new Error("A API devolveu uma parte inválida.");
      }

      const response = await adminFetch(part.url.slice("/api/admin".length));
      saveFile(await downloadBlob(response), part.filename);
      setMessage({ text: `${part.filename} preparado para download.` });
    });
  }

  return (
    <Section title="Exportar acervo">
      <div className="panel">
        <p>Prepare volumes numerados e escolha quais partes baixar.</p>
        <Button
          type="button"
          disabled={Boolean(operation)}
          onClick={() => void prepare()}
        >
          Preparar exportação
        </Button>
        {operation && <p role="status">{operation}</p>}
        {message && <p role={message.error ? "alert" : "status"}>{message.text}</p>}
        {plan &&
          (plan.parts.length ? (
            <ul className="atlas-admin-records">
              {plan.parts.map((part) => (
                <li key={part.filename}>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={Boolean(operation)}
                    onClick={() => void download(part)}
                  >
                    {part.filename}
                  </Button>
                  <span> {part.count} registros</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Nenhuma parte disponível para exportação.</p>
          ))}
      </div>
    </Section>
  );
}

function saveFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
