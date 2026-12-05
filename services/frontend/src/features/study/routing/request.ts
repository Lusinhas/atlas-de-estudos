import { libraryFilters } from "./links";

export type Api = (path: string, init?: RequestInit) => Promise<Response>;
const parameters = {
  busca: "search",
  curso: "course",
  area: "areas",
  formato: "kinds",
  pagina: "page",
};

export function matches(pathname: string) {
  return /^\/(?:aulas|treinos)(?:\/|$)/.test(pathname);
}

export function endpoint(url: URL) {
  const [section, group, entry, ...rest] = url.pathname.split("/").filter(Boolean);

  if (rest.length) {
    return null;
  }

  const strategy =
    (section === "treinos" && group === "estrategias") ||
    (section === "aulas" && group === "estrategias-de-prova");

  if (strategy) {
    return `/api/strategies${entry ? `/estrategias-de-prova/${entry}` : ""}`;
  }

  if (section === "treinos") {
    return entry ? null : `/api/training${group ? `/${group}` : ""}`;
  }

  if (section !== "aulas") {
    return null;
  }

  if (group) {
    return entry ? `/api/lessons/${group}/${entry}` : `/api/courses/${group}`;
  }

  const filters = libraryFilters(url);
  const query = new URLSearchParams();

  for (const [publicName, apiName] of Object.entries(parameters)) {
    const value = filters.get(publicName);

    if (value) {
      query.set(apiName, value);
    }
  }

  return `/api/lessons${query.size ? `?${query}` : ""}`;
}

export async function loadPage(url: URL, api: Api): Promise<unknown> {
  const path = endpoint(url);

  if (!path) {
    return { status: 404 };
  }

  const response = await api(path);

  if (!response.ok) {
    return { status: response.status };
  }

  return response.json();
}
