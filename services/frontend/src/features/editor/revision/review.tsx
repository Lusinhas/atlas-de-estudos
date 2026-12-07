import { useId } from "react";
import { display, type FieldName, labels } from "~/features/editor/fields";
import type { Row } from "~/features/editor/session/state";
import { AtlasIcon, Icon } from "~/ui/elements";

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
    <aside className="notice warning editor-conflict" aria-labelledby="editor-conflict">
      <Icon name="alert" size={18} />
      <div>
        <h3 id="editor-conflict">O registro mudou durante a edição.</h3>
        <p>Confira a versão atual do acervo e concilie suas alterações.</p>
        <details className="disclosure editor-remote">
          <summary>
            Ver versão atual
            <AtlasIcon name="down" size={14} />
          </summary>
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
        <button className="button small" type="button" onClick={adopt}>
          Usar versão atual como base
        </button>
      </div>
    </aside>
  );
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
        <option value="">Manter o fluxo de conferência</option>
        <option value="pending">Marcar como pendente</option>
        <option value="verified">Marcar como verificada</option>
      </select>
      <p className="hint" id={`${id}-hint`}>
        Alterar o enunciado ou o texto de apoio exige uma nova conferência.
      </p>
    </div>
  );
}
