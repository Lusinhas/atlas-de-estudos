import { useState } from "react";
import { request, useAction } from "~/features/editor/session";
import { Imports } from "./imports";

interface Part {
  url: string;
  filename: string;
  count?: number;
}

export function Transfer({ token }: { token: string }) {
  const [parts, setParts] = useState<Part[]>([]);
  const action = useAction();

  return (
    <>
      <h2>Exportar acervo</h2>
      <div className="editor-form panel">
        <p>Prepare volumes numerados e escolha quais partes baixar.</p>
        <button
          type="button"
          className="button primary"
          disabled={action.pending}
          onClick={() =>
            action.run(async () => {
              const plan = await request("export/plan", "GET", token);
              setParts(plan.parts);

              return plan.parts.length ? undefined : "Nenhum volume disponível.";
            })
          }
        >
          Preparar exportação
        </button>
        {action.message && <p role="status">{action.message}</p>}
        {parts.map((part) => (
          <a key={part.url} href={part.url} download={part.filename}>
            {part.filename} {part.count} registros
          </a>
        ))}
      </div>
      <Imports token={token} />
    </>
  );
}
