import {
  areas,
  creatable,
  type Section,
  section,
  sections,
} from "~/features/editor/navigation";
import { recordHeading } from "~/features/editor/records/display";
import type { EditorState } from "~/features/editor/session";
import type { CrumbStep } from "~/ui/page";

export interface Heading {
  title: string;
  description?: string;
  trail?: CrumbStep[];
  area?: string;
}

const home: CrumbStep = { label: "Área editorial", href: "/admin" };
const fresh: Partial<Record<Section, string>> = {
  categorias: "Nova categoria",
  disciplinas: "Nova disciplina",
  etapas: "Nova etapa",
  aulas: "Nova aula",
  questoes: "Nova questão",
  redacoes: "Nova proposta",
  provas: "Nova prova",
  instituicoes: "Nova instituição",
  arquivos: "Novo arquivo",
};

const overview: Heading = {
  title: "Visão geral",
  description: "Acompanhe o acervo e comece uma tarefa editorial.",
};

export function heading(state: EditorState): Heading {
  const key = section(state);

  if (!key) {
    return overview;
  }

  const [title, , summary] = sections[key];
  const area = areas[key];

  if (!state.id) {
    return { title, description: summary, area };
  }

  const record = recordTitle(state, key);
  const collection = { label: title, href: `/admin/${key}` };

  return { title: record, trail: trail(state, collection, record), area };
}

export function creates(state: EditorState) {
  return creatable.includes(state.section as Section) && !state.id;
}

export function purgeable(state: EditorState) {
  return creates(state) && !state.term && (state.total ?? 0) > 0;
}

export function questionRecord(state: EditorState) {
  return state.section === "questoes" && !!state.item;
}

function trail(state: EditorState, collection: CrumbStep, record: string) {
  if (state.mode !== "pistas") {
    return [home, collection];
  }

  const href = `/admin/questoes/${encodeURIComponent(state.id)}`;

  return [home, collection, { label: record, href }, { label: "Pistas" }];
}

function recordTitle(state: EditorState, key: Section) {
  const record = state.item && recordHeading(key, state.item);

  if (record) {
    return record;
  }

  return state.item ? "Editar registro" : (fresh[key] ?? "Novo registro");
}
