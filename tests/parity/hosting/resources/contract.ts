import { query } from "./query";

export const production = "https://atlas.lucinhas.workers.dev";

const collections: Record<string, [string, number, number]> = {
  assessments: ["afericoes", 1, 1],
  catalog: ["catalogo", 0, 0],
  courses: ["cursos", 1, 1],
  "essay-library": ["biblioteca-redacoes", 0, 0],
  essays: ["redacoes", 0, 1],
  exams: ["provas", 0, 1],
  institutions: ["instituicoes", 0, 0],
  lessons: ["aulas", 0, 2],
  models: ["modelos", 0, 1],
  offline: ["offline", 0, 0],
  questions: ["questoes", 0, 1],
  repertoires: ["repertorios", 0, 1],
  search: ["busca", 0, 0],
  strategies: ["estrategias", 0, 2],
  training: ["treinos", 0, 1],
};

const original = new Map(
  Object.entries(collections).map(([name, [old]]) => [old, name]),
);
const picture =
  /^\/api\/(?:acervo\/midia|assets\/media)\/[a-f0-9]{16,64}\.(?:png|jpe?g|webp|avif|gif)$/;

export function isPublicRead(url: URL) {
  return (
    (!url.search && picture.test(url.pathname)) ||
    !!publicUrl(url, false) ||
    !!translate(url, false, true)
  );
}

export function publicUrl(input: URL, legacy: boolean) {
  return translate(input, legacy, false);
}

function translate(input: URL, legacy: boolean, fromLegacy: boolean) {
  const [, api, key, ...parts] = input.pathname.split("/");
  const section = fromLegacy ? original.get(key) : key;

  if (api !== "api" || !section || !Object.hasOwn(collections, section)) {
    return null;
  }

  const [name, min, max] = collections[section];

  if (
    parts.length < min ||
    parts.length > max ||
    parts.some((part) => !/^[a-z0-9][a-z0-9-]{0,160}$/.test(part))
  ) {
    return null;
  }

  const parameters = query(input.searchParams, section, legacy, fromLegacy);

  if (!parameters) {
    return null;
  }

  const resource = legacy ? name : section;
  const suffix =
    legacy && section === "strategies" && parts.length === 2 ? [parts[1]] : parts;
  const target = new URL(["", "api", resource, ...suffix].join("/"), production);
  target.search = parameters.toString();

  return target;
}
