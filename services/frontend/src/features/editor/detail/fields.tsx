import { type FieldName, Input } from "~/features/editor/fields";
import type { EditorState, Row } from "~/features/editor/session";

interface FieldsProps {
  state: EditorState;
  fields: readonly FieldName[];
  draft?: Row;
}

export function Fields({ state, fields, draft }: FieldsProps) {
  const visible = fields.filter((key) => key !== "publication");

  return (
    <section className="board" aria-labelledby="editor-record-heading">
      <header className="board-head">
        <h2 id="editor-record-heading">
          {state.item ? "Editar registro" : "Criar registro"}
        </h2>
        <p>{visible.length} campos</p>
      </header>
      <div className="field-rows editor-record-fields">
        {visible.map((key) => (
          <Input
            key={key}
            name={key}
            section={state.section}
            options={state.options}
            choices={draft?.choices}
            value={draft?.[key]}
          />
        ))}
      </div>
    </section>
  );
}
