import { type FieldName, Input, requiredFields } from "~/features/editor/fields";
import { IconPicker } from "~/features/editor/icons";
import { type EditorState, type Row, resources } from "~/features/editor/session";
import type { Problem } from "./problems";

interface FieldsProps {
  state: EditorState;
  fields: readonly FieldName[];
  draft?: Row;
  problem?: Problem;
}

const structure = new Set(["areas", "courses", "modules"]);
const missing: Partial<Record<FieldName, string>> = {
  area: "Nenhuma categoria cadastrada. Crie uma em Categorias antes da disciplina.",
  courseId: "Nenhuma disciplina cadastrada. Crie uma em Disciplinas antes da etapa.",
};

export function Fields({ state, fields, draft, problem }: FieldsProps) {
  const resource = resources[state.section]?.[0] ?? "";
  const required = requiredFields[resource] ?? [];
  const locked = resource === "areas" && !!state.item;
  const visible = fields.filter((key) => key !== "publication");
  const message = (key: FieldName) =>
    problem?.field === key ? problem.message : undefined;

  return (
    <section className="board" aria-labelledby="editor-record-heading">
      <header className="board-head">
        <h2 id="editor-record-heading">
          {state.item ? "Editar registro" : "Criar registro"}
        </h2>
        <p>{visible.length} campos</p>
      </header>
      <div className="field-rows editor-record-fields">
        {visible.map((key) =>
          key === "icon" ? (
            <IconPicker
              key={key}
              record={draft}
              resource={resource}
              token={state.token ?? ""}
              problem={message(key)}
            />
          ) : (
            <Input
              key={key}
              name={key}
              resource={resource}
              options={state.options}
              choices={draft?.choices}
              value={draft?.[key]}
              hint={guidance(key, resource, locked, state.options)}
              problem={message(key)}
              required={required.includes(key)}
              locked={key === "slug" && locked}
            />
          ),
        )}
      </div>
    </section>
  );
}

function guidance(key: FieldName, resource: string, locked: boolean, options?: Row[]) {
  if (key === "slug" && locked) {
    return "O identificador da categoria não muda depois da criação.";
  }

  if (key === "slug" && structure.has(resource)) {
    return "Use letras sem acento, números, hífens ou sublinhados.";
  }

  return options?.length ? undefined : missing[key];
}
