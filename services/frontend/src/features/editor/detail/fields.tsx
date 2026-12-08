import { CheckField } from "~/features/editor/check";
import { type FieldName, Input, requiredFields } from "~/features/editor/fields";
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

type Group = readonly [string, readonly FieldName[]];

const identity = "Identificação";
const groups: Record<string, readonly Group[]> = {
  questions: [
    [identity, ["examId", "number", "code", "kind"]],
    ["Texto da questão", ["statement", "context"]],
    ["Respostas", ["choices", "answer"]],
  ],
  lessons: [
    [identity, ["moduleId", "slug", "title", "subtitle"]],
    ["Texto da aula", ["content"]],
    ["Pergunta rápida", ["check"]],
  ],
  essays: [
    [identity, ["title", "slug", "year", "institutionId"]],
    ["Proposta", ["theme", "context", "sourceUrl"]],
  ],
  areas: [
    [identity, ["name", "slug", "description", "position"]],
    ["Ícone", ["icon"]],
  ],
  courses: [
    [identity, ["title", "slug", "area", "description", "position"]],
    ["Ícone", ["icon"]],
  ],
};

const structure = new Set(["areas", "courses", "modules"]);
const missing: Partial<Record<FieldName, string>> = {
  area: "Nenhuma categoria cadastrada. Crie uma em Categorias antes da disciplina.",
  courseId: "Nenhuma disciplina cadastrada. Crie uma em Disciplinas antes da etapa.",
};

export function Fields({ state, fields, draft, problem }: FieldsProps) {
  const resource = resources[state.section]?.[0] ?? "";
  const visible: readonly FieldName[] = fields.filter((key) => key !== "publication");
  const sections = groups[resource] ?? [[identity, visible] as const];

  return sections.map(([title, keys]) => (
    <ContentSection key={title} rows title={title}>
      <div className="field-grid editor-fields">
        {keys
          .filter((key) => visible.includes(key))
          .map((key) => (
            <Field key={key} name={key} state={state} draft={draft} problem={problem} />
          ))}
      </div>
    </ContentSection>
  ));
}

function Field(props: Omit<FieldsProps, "fields"> & { name: FieldName }) {
  const { name, state, draft, problem } = props;
  const resource = resources[state.section]?.[0] ?? "";
  const locked = resource === "areas" && !!state.item;
  const message = problem?.field === name ? problem.message : undefined;

  if (name === "answer") {
    return null;
  }

  if (name === "check") {
    return <CheckField value={draft?.check} problem={message} />;
  }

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
