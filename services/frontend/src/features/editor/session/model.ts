import type { Api } from "~/application/routing";
import { searchHistory } from "~/features/editor/history/terms";
import { type Directory, directory } from "~/features/editor/students/model";
import type { StudentRole } from "~/features/identity/session/model";

export const resources: Record<string, [string, string]> = {
  aulas: ["lessons", "Aulas"],
  questoes: ["questions", "Questões"],
  redacoes: ["essays", "Redações"],
  provas: ["exams", "Provas"],
  instituicoes: ["institutions", "Instituições"],
  arquivos: ["assets", "Arquivos"],
};
export type Row = Record<string, unknown>;
export interface EditorState {
  token?: string;
  students?: Directory;
  role?: StudentRole;
  studentSession?: boolean;
  term?: string;
  username?: string;
  mode?: string;
  total?: number;
  section: string;
  id: string;
  item?: Row;
  items?: Row[];
  options?: Row[];
  page?: number;
  pageCount?: number;
}

export async function loadEditor(url: URL, api: Api): Promise<EditorState> {
  const [, , part = "", record = "", mode = ""] = url.pathname.split("/");
  const aliases: Record<string, string> = {
    acervo: "arquivos",
    midias: "arquivos",
    propostas: "redacoes",
    imagens: "arquivos",
    exportar: "transferir",
    importar: "transferir",
    transferencia: "transferir",
    senha: "conta",
  };
  const section = aliases[part] || part;
  const id = record || url.searchParams.get("id") || "";
  const state: EditorState = {
    section,
    id,
    mode,
    term: url.searchParams.get("busca") ?? "",
  };
  const auth = await api("/api/admin/me");

  if (!auth.ok) {
    if (auth.status !== 401 && auth.status !== 403) {
      throw Object.assign(new Error(), { status: auth.status });
    }

    return state;
  }

  const session = await auth.json();
  state.token = session.csrfToken;
  state.username = session.admin?.username;

  state.role = session.admin?.role;
  state.studentSession = session.studentSession === true;
  if (section === "estudantes") {
    state.students = await directory(url, api);
    return state;
  }

  const resource = section === "auditoria" ? "audit" : resources[section]?.[0];

  if (!resource) {
    return state;
  }

  const base = `/api/admin/${resource}`;

  if (!id || section === "auditoria") {
    const term = state.term ?? "";
    const query = new URLSearchParams({
      page: url.searchParams.get("pagina") ?? "1",
      search: section === "auditoria" ? searchHistory(term) : term,
    });
    Object.assign(state, await json(api, `${base}?${query}`));

    return state;
  }

  if (!["novo", "nova", "criar"].includes(id)) {
    state.item = (await json(api, `${base}/${encodeURIComponent(id)}`)).item;
  }

  const links: Record<string, string> = {
    questions: "exams",
    exams: "institutions",
    lessons: "modules",
    essays: "institutions",
  };

  if (links[resource]) {
    state.options = (
      await json(api, `/api/admin/${links[resource]}?pageSize=100`)
    ).items;
  }

  return state;
}

async function json(api: Api, path: string) {
  const response = await api(path);

  if (!response.ok) {
    throw Object.assign(new Error(), { status: response.status });
  }

  return response.json();
}
