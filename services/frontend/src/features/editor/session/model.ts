import type { Api } from "~/application/routing";
import { identityOf } from "~/features/admin/brand/model";
import { searchHistory } from "~/features/admin/history/terms";
import { directory, policies } from "~/features/admin/students/model";
import { visibility } from "~/features/admin/visibility/model";
import { family } from "~/features/editor/detail/family";
import { overview } from "~/features/editor/overview/model";
import { read } from "./request";
import { editorRoute, newRecords, resources } from "./route";
import { type EditorState, managesStudents, type Row } from "./state";

type Loader = (state: EditorState, url: URL, api: Api) => Promise<Partial<EditorState>>;

const relations: Record<string, string> = {
  questions: "exams",
  exams: "institutions",
  lessons: "modules",
  essays: "institutions",
  courses: "areas",
  modules: "courses",
};

const parents: Record<string, [string, string]> = {
  courses: ["categoria", "area"],
  modules: ["disciplina", "courseId"],
};

const tools: Record<string, Loader> = {
  "": async (state, _, api) => overview(api, managesStudents(state)),
  estudantes: async (_, url, api) => {
    const [students, settings] = await Promise.all([
      directory(url, api),
      policies(api),
    ]);

    return { students, settings };
  },
  politicas: async (_, __, api) => ({ settings: await policies(api) }),
  secoes: async (_, __, api) => ({ sections: await visibility(api) }),
  identidade: async (_, __, api) => ({ identity: await identityOf(api) }),
};

export async function loadEditor(url: URL, api: Api): Promise<EditorState> {
  const { section, id, mode } = editorRoute(url);
  const term = url.searchParams.get("busca") ?? "";
  const state: EditorState = { section, id, mode, term };
  const auth = await api("/api/admin/me");

  if (!auth.ok) {
    if (auth.status !== 401) {
      throw Object.assign(new Error(), { status: auth.status });
    }

    return state;
  }

  Object.assign(state, identity(await auth.json()));

  const load = tools[section] ?? content;

  return Object.assign(state, await load(state, url, api));
}

function identity(session: {
  csrfToken?: string;
  admin?: { username?: string; role?: EditorState["role"] };
  studentSession?: boolean;
}) {
  return {
    token: session.csrfToken,
    username: session.admin?.username,
    role: session.admin?.role,
    studentSession: session.studentSession === true,
  };
}

async function content(state: EditorState, url: URL, api: Api) {
  const audit = state.section === "auditoria";
  const resource = audit ? "audit" : resources[state.section]?.[0];

  if (!resource) {
    return {};
  }

  if (!state.id || audit) {
    const term = state.term ?? "";
    const query = new URLSearchParams({
      page: url.searchParams.get("pagina") ?? "1",
      search: audit ? searchHistory(term) : term,
    });
    const page = read(api, `/api/admin/${resource}?${query}`);

    return resource === "questions" ? withBoards(page, api) : page;
  }

  return record(state, resource, url, api);
}

async function withBoards(page: Promise<Partial<EditorState>>, api: Api) {
  const [list, boards] = await Promise.all([page, institutions(api)]);
  const items = list.items?.map((item) => ({
    ...item,
    institution: boards.get(String(item.institutionSlug)),
  }));

  return { ...list, items };
}

async function institutions(api: Api) {
  const path = "/api/admin/institutions?pageSize=100";
  const list = await read(api, path).catch(() => ({}));
  const boards: Row[] = list.items ?? [];

  return new Map(boards.map((board) => [String(board.slug), board]));
}

async function record(state: EditorState, resource: string, url: URL, api: Api) {
  const base = `/api/admin/${resource}`;
  const fresh = newRecords.has(state.id);
  const item: Row | undefined = fresh
    ? undefined
    : (await read(api, `${base}/${encodeURIComponent(state.id)}`)).item;
  const related = relations[resource];
  const options = related
    ? (await read(api, `/api/admin/${related}?pageSize=100`)).items
    : undefined;

  return {
    item,
    options,
    family: item ? await family(resource, item, api) : undefined,
    prefill: fresh ? prefill(resource, url) : undefined,
  };
}

function prefill(resource: string, url: URL): Row | undefined {
  const [param, field] = parents[resource] ?? [];
  const value = param ? url.searchParams.get(param)?.trim() : undefined;

  return field && value ? { [field]: value } : undefined;
}
