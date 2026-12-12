import { CheckField } from "~/features/editor/check";
import { type FieldName, Input, requiredFields } from "~/features/editor/fields";
import { layoutOf, spanOf } from "~/features/editor/grid";
import { IconPicker } from "~/features/editor/icons";
import { type EditorState, type Row, resources } from "~/features/editor/session";
import { ContentSection } from "~/features/identity/settings";
import type { Problem } from "./problems";

interface FieldsProps {
  state: EditorState;
  fields: readonly FieldName[];
  draft?: Row;
  problem?: Problem;
}

type FieldProps = Omit<FieldsProps, "fields"> & { name: FieldName; span?: string };

const structure = new Set(["areas", "courses", "modules"]);
const missing: Partial<Record<FieldName, string>> = {
  area: "Nenhuma categoria cadastrada. Crie uma em Categorias antes da disciplina.",
  courseId: "Nenhuma disciplina cadastrada. Crie uma em Disciplinas antes da etapa.",
};

export function Fields({ state, fields, draft, problem }: FieldsProps) {
  const resource = resources[state.section]?.[0] ?? "";
  const visible = fields.filter((key) => key !== "publication");
  const shared = { state, draft, problem };

  return layoutOf(resource, visible).map(([title, lines]) => {
    if (lines.length === 1 && lines[0].length === 1 && lines[0][0] === "check") {
      const message = problem?.field === "check" ? problem.message : undefined;

      return (
        <CheckField key={title} title={title} value={draft?.check} problem={message} />
      );
    }

    return (
      <ContentSection key={title} rows title={title}>
        <div className="field-grid editor-fields">
          {lines.flatMap((line) =>
            line.map((key) => (
              <Field key={key} name={key} span={spanOf(line, key)} {...shared} />
            )),
          )}
        </div>
      </ContentSection>
    );
  });
}

function Field(props: FieldProps) {
  const { name, state, draft, problem } = props;
  const resource = resources[state.section]?.[0] ?? "";
  const locked = resource === "areas" && !!state.item;
  const message = problem?.field === name ? problem.message : undefined;

  if (name === "icon") {
    const token = state.token ?? "";

    return (
      <IconPicker record={draft} resource={resource} token={token} problem={message} />
    );
  }

  return (
    <Input
      name={name}
      resource={resource}
      options={state.options}
      answer={draft?.answer}
      value={draft?.[name]}
      hint={guidance(name, resource, locked, state.options)}
      problem={message}
      required={(requiredFields[resource] ?? []).includes(name)}
      locked={name === "slug" && locked}
      span={props.span}
    />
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
