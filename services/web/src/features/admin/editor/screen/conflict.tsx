import { Button } from "../../../../ui/styles";
import { type EditorialRecord, type Field, fieldValue } from "../data";

export function Conflict({
  current,
  schema,
  load,
  approve,
}: {
  current?: EditorialRecord;
  schema: readonly Field[];
  load: () => Promise<void>;
  approve: () => void;
}) {
  return (
    <section className="notice" aria-label="Registro alterado por outra pessoa">
      <p>Outra edição foi salva primeiro. Seu rascunho continua no formulário.</p>
      <div className="actions">
        <Button type="button" variant="secondary" onClick={() => void load()}>
          Consultar versão atual
        </Button>
      </div>
      {current && (
        <>
          <dl>
            {schema.map((field) => (
              <div key={field.key}>
                <dt>{field.label}</dt>
                <dd>{fieldValue(current, field).text || "—"}</dd>
              </div>
            ))}
          </dl>
          <Button type="button" variant="secondary" onClick={approve}>
            Usar a versão atual como base
          </Button>
        </>
      )}
    </section>
  );
}
