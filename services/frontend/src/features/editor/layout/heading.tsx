import {
  areas,
  collections,
  type Section,
  sections,
} from "~/features/editor/navigation";
import { recordDisplay } from "~/features/editor/records/display";
import type { EditorState } from "~/features/editor/session";
import { Icon } from "~/ui/elements";
import type { CrumbStep } from "~/ui/page";

const home: CrumbStep = { label: "Administração do Atlas", href: "/admin" };
const creatable = new Set<string>(collections);
const hints = "Prepare a ajuda que o estudante poderá abrir durante a resolução.";

export function Actions({ state }: { state: EditorState }) {
  return creatable.has(state.section) && !state.id ? (
    <div className="actions">
      <a className="button primary" href={`/admin/${state.section}/novo`}>
        <Icon name="plus" size={16} />
        Criar registro
      </a>
    </div>
  ) : null;
}

export function intro(state: EditorState, key?: Section) {
  if (state.mode === "pistas") {
    const number = state.item?.number;
    const eyebrow = number == null ? "Questão" : `Questão ${String(number)}`;

    return { title: "Editar pistas", eyebrow, description: hints, area: "questions" };
  }

  if (!key) {
    const description = "Altere a senha usada para entrar na administração.";

    return {
      title: "Conta editorial",
      eyebrow: "Área editorial",
      description,
      area: undefined,
    };
  }

  const [title, , summary] = sections[key];

  if (!state.id) {
    return { title, eyebrow: group(key), description: summary, area: areas[key] };
  }

  const record = state.item && recordDisplay(key, state.item).title;
  const description = record ? undefined : "Preencha os campos do novo registro.";
  const heading = recordTitle(state, key);

  return { title: heading, eyebrow: title, description, area: areas[key] };
}

function group(key: Section) {
  if (creatable.has(key)) {
    return "Coleção editorial";
  }

  const restricted = key === "auditoria" || key === "estudantes";

  return restricted ? "Administração" : "Ferramenta do acervo";
}

export function steps(state: EditorState, key?: Section): CrumbStep[] {
  if (!key) {
    return [home, { label: "Conta editorial" }];
  }

  const collection = { label: sections[key][0], href: `/admin/${key}` };
  const record = { label: recordTitle(state, key) };

  if (state.mode === "pistas") {
    const href = `/admin/${key}/${encodeURIComponent(state.id)}`;

    return [home, collection, { ...record, href }, { label: "Editar pistas" }];
  }

  return state.id ? [home, collection, record] : [home, { label: collection.label }];
}

function recordTitle(state: EditorState, key: Section) {
  const record = state.item && recordDisplay(key, state.item).title;

  return record || (state.item ? "Editar registro" : "Novo registro");
}
