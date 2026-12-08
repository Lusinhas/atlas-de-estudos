import { useId } from "react";
import { checkSummary } from "~/features/editor/check";
import { display, type FieldName, fieldLabel } from "~/features/editor/fields";
import { iconSummary } from "~/features/editor/icons";
import type { Row } from "~/features/editor/session/state";
import { labelled } from "~/ui/common";
import { Icon } from "~/ui/elements";

export function Conflict({
  remote,
  resource,
  fields,
  adopt,
}: {
  remote: Row;
  resource: string;
  fields: readonly FieldName[];
  adopt: () => void;
}) {
  return (
    <section
      className="notice warning editor-conflict"
      aria-labelledby="editor-conflict"
    >
      <Icon name="alert" size={16} />
      <div>
        <h3 id="editor-conflict">O registro mudou durante a edição.</h3>
        <p>Confira a versão atual do acervo e concilie suas alterações.</p>
        <details className="disclosure editor-remote">
          <summary>
            Ver versão atual
            <Icon name="down" size={16} />
          </summary>
          <div className="disclosure-content">
            <dl>
              {fields.map((key) => (
                <div key={key}>
                  <dt>{labelled(fieldLabel(key, resource))}</dt>
                  <dd>{remoteValue(remote, key) || "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </details>
        <button className="button small" type="button" onClick={adopt}>
          Usar versão atual como base
        </button>
      </div>
    </section>
  );
}

function remoteValue(remote: Row, key: FieldName) {
  if (key === "check") {
    return checkSummary(remote.check);
  }

  return key === "icon" ? iconSummary(remote) : display(remote[key]);
}

export function Review({ verified }: { verified: unknown }) {
  const id = useId();

  return (
    <div className="field">
      <label htmlFor={id}>Conferência da transcrição</label>
      <select
        id={id}
        name="review"
        aria-describedby={`${id}-hint`}
        defaultValue={
          typeof verified === "boolean" ? (verified ? "verified" : "pending") : ""
        }
      >
        <option value="">Manter a situação atual</option>
        <option value="pending">Marcar como pendente</option>
        <option value="verified">Marcar como verificada</option>
      </select>
      <p className="hint" id={`${id}-hint`}>
        Alterar o enunciado ou o texto de apoio exige uma nova conferência.
      </p>
    </div>
  );
}
