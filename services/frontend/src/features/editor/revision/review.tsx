import { display, type FieldName, labels } from "~/features/editor/fields";
import type { Row } from "~/features/editor/session";

export function Conflict({
  remote,
  fields,
  adopt,
}: {
  remote: Row;
  fields: readonly FieldName[];
  adopt: () => void;
}) {
  return (
    <aside className="panel">
      <h3>O registro mudou durante a edição.</h3>
      <p>Confira a versão atual do acervo e concilie suas alterações.</p>
      <details className="disclosure">
        <summary>Ver versão atual</summary>
        <div className="disclosure-content">
          <dl>
            {fields.map((key) => (
              <div key={key}>
                <dt>{labels[key]}</dt>
                <dd>{display(remote[key]) || "—"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>
      <button className="button" type="button" onClick={adopt}>
        Usar versão atual como base
      </button>
    </aside>
  );
}

export function Review({
  metadata,
  verified,
}: {
  metadata: unknown;
  verified: unknown;
}) {
  const status = (metadata as { transcription?: { status?: string } })?.transcription
    ?.status;

  return (
    <>
      <p>Transcrição: {status === "verified" ? "Verificada" : "Pendente"}</p>
      <label>
        Conferência da transcrição
        <select
          name="review"
          defaultValue={
            typeof verified === "boolean" ? (verified ? "verified" : "pending") : ""
          }
        >
          <option value="">Manter o fluxo de conferência</option>
          <option value="pending">Marcar como pendente</option>
          <option value="verified">Marcar como verificada</option>
        </select>
      </label>
      <p>Alterar o enunciado ou o texto de apoio exige uma nova conferência.</p>
    </>
  );
}
