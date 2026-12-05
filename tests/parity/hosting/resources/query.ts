const lists = /^(?:lessons|questions|exams|essays|models|repertoires|strategies)$/;

const parameters: Record<string, [string, RegExp, RegExp]> = {
  page: ["pagina", lists, /^[1-9]\d?$/],
  pageSize: ["porPagina", lists, /^[1-9]\d?$/],
  limit: ["limite", /^search$/, /^[1-9]\d?$/],
  search: ["busca", /^(?:search|lessons|questions)$/, /^(?:frações|história)$/],
  institutions: ["instituicoes", /^exams$/, /^[a-z][a-z0-9-]{0,40}$/],
  years: ["anos", /^exams$/, /^(?:19|20)\d{2}$/],
};

const original = new Map(
  Object.entries(parameters).map(([name, [old]]) => [old, name]),
);

export function query(
  input: URLSearchParams,
  section: string,
  toLegacy: boolean,
  fromLegacy: boolean,
) {
  const output = new URLSearchParams();

  for (const [key, value] of input) {
    const name = fromLegacy ? original.get(key) : key;

    if (!name || !Object.hasOwn(parameters, name)) {
      return null;
    }

    const [translated, domains, values] = parameters[name];

    if (!domains.test(section) || !values.test(value)) {
      return null;
    }

    output.append(toLegacy ? translated : name, value);
  }

  return output;
}
