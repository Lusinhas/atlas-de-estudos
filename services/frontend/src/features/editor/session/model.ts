import type { Api } from "~/application/routing";
import { searchHistory } from "~/features/editor/history/terms";
import { directory } from "~/features/editor/students/model";

import { editorRoute, newRecords, resources } from "./route";
import type { EditorState } from "./state";

const relations: Record<string, string> = {
  questions: "exams",
  exams: "institutions",
  lessons: "modules",
  essays: "institutions",
  courses: "areas",
  modules: "courses",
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

  if (section === "estudantes") {
    state.students = await directory(url, api);

    return state;
  }

  return content(state, url, api);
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
    return state;
  }

  const base = `/api/admin/${resource}`;

  if (!state.id || audit) {
    const term = state.term ?? "";
    const query = new URLSearchParams({
      page: url.searchParams.get("pagina") ?? "1",
      search: audit ? searchHistory(term) : term,
    });

    return Object.assign(state, await json(api, `${base}?${query}`));
  }

  return record(state, resource, api);
}

async function record(state: EditorState, resource: string, api: Api) {
  const base = `/api/admin/${resource}`;

  if (!newRecords.has(state.id)) {
    state.item = (await json(api, `${base}/${encodeURIComponent(state.id)}`)).item;
  }

  if (relations[resource]) {
    const path = `/api/admin/${relations[resource]}?pageSize=100`;
    state.options = (await json(api, path)).items;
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
