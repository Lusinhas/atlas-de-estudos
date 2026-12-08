import {
  areas,
  collections,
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
  wide: boolean;
}

const home: CrumbStep = { label: "Área editorial", href: "/admin" };
const narrow = new Set<string>([
  "politicas",
  "secoes",
  "identidade",
  "conta",
  "transferir",
]);
const overview: Heading = {
  title: "Visão geral",
  description: "Acompanhe o acervo e comece uma tarefa editorial.",
  wide: true,
};

export function heading(state: EditorState): Heading {
  const key = section(state);

  if (!key) {
    return overview;
  }

  const [title, , summary] = sections[key];
  const area = areas[key];

  if (!state.id) {
    return { title, description: summary, area, wide: !narrow.has(key) };
  }

  const record = recordTitle(state, key);
  const collection = { label: title, href: `/admin/${key}` };

  return { title: record, trail: trail(state, collection, record), area, wide: true };
}

export function creates(state: EditorState) {
  return collections.includes(state.section as Section) && !state.id;
}

export function questionRecord(state: EditorState) {
  return state.section === "questoes" && !!state.item;
}

function trail(state: EditorState, collection: CrumbStep, record: string) {
  if (state.mode !== "pistas") {
    return [home, collection, { label: record }];
  }

  const href = `/admin/questoes/${encodeURIComponent(state.id)}`;

  return [home, collection, { label: record, href }, { label: "Pistas" }];
}

function recordTitle(state: EditorState, key: Section) {
  const record = state.item && recordHeading(key, state.item);

  return record || (state.item ? "Editar registro" : "Novo registro");
}
