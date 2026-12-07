import {
  areas,
  collections,
  type Section,
  type Step,
  sections,
} from "~/features/editor/navigation";
import { recordDisplay } from "~/features/editor/records/display";
import type { EditorState } from "~/features/editor/session";
import { AtlasIcon, Icon } from "~/ui/elements";

const home: Step = { label: "Área editorial", href: "/admin" };
const creatable = new Set<string>(collections);
const hints = "Prepare a ajuda que o estudante poderá abrir durante a resolução.";

export function Actions({ state }: { state: EditorState }) {
  if (state.section === "estudantes") {
    return (
      <div className="actions">
        <a className="button" href="#estudantes">
          <AtlasIcon name="down" size={16} />
          Ver contas de estudantes
        </a>
      </div>
    );
  }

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

    return { title: "Conta editorial", eyebrow: "Área editorial", description };
  }

  const [title, , summary] = sections[key];
  const record = state.item && recordDisplay(key, state.item).title;
  const fresh = "Preencha os campos do novo registro.";
  const description = state.id ? record || fresh : summary;

  return { title, eyebrow: group(key), description, area: areas[key] };
}

function group(key: Section) {
  if (creatable.has(key)) {
    return "Coleção editorial";
  }

  const restricted = key === "auditoria" || key === "estudantes";

  return restricted ? "Administração" : "Ferramenta do acervo";
}

export function steps(state: EditorState, key?: Section): Step[] {
  if (!key) {
    return [home, { label: "Conta editorial" }];
  }

  const collection = { label: sections[key][0], href: `/admin/${key}` };
  const record = `/admin/${key}/${encodeURIComponent(state.id)}`;

  if (state.mode === "pistas") {
    const label = `Questão ${String(state.item?.number ?? "")}`.trim();

    return [home, collection, { label, href: record }, { label: "Pistas" }];
  }

  if (state.id) {
    const label = state.item ? "Editar registro" : "Novo registro";

    return [home, collection, { label }];
  }

  return [home, { label: collection.label }];
}
