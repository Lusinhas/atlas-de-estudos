const lists = /^(?:lessons|questions|exams|essays|models|repertoires|strategies)$/;
const study = /^(?:lessons|strategies)$/;
const practice = /^(?:questions|exams|essays)$/;
const option = /^[\p{L}\d][\p{L}\d .,/_-]{0,119}$/u;
const page = /^(?:[1-9]\d{0,3}|10000)$/;
const kinds = /^(?:questions|exams|lessons|strategies)$/;

type Parameter = readonly [
  name: string,
  legacy: string,
  sections: RegExp,
  values: RegExp,
  translation?: Record<string, string>,
];

const parameters: Parameter[] = [
  ["page", "pagina", lists, page],
  ["pageSize", "porPagina", lists, /^(?:[1-9]\d?|100)$/],
  ["limit", "limite", /^search$/, /^[1-9]\d?$/],
  [
    "search",
    "busca",
    /^(?:search|lessons|questions|exams|essays|strategies)$/,
    /^(?:frações|história|Atlas)$/i,
  ],
  ["course", "curso", study, /^[a-z0-9][a-z0-9-]{0,119}$/],
  ["areas", "area", study, option],
  ["areas", "areas", /^questions$/, option],
  ["kinds", "tipos", kinds, option],
  ["institutions", "instituicoes", practice, option],
  ["years", "anos", practice, /^(?:19|20)\d{2}(?:,(?:19|20)\d{2})*$/],
  ["subjects", "assuntos", /^questions$/, option],
  ["subject", "assunto", /^questions$/, option],
  ["phases", "fases", /^(?:questions|exams)$/, option],
  ["difficulties", "dificuldades", /^questions$/, option],
  ["hasSolution", "comResolucao", /^questions$/, /^(?:true|1)$/, { true: "1" }],
  [
    "sort",
    "ordem",
    /^questions$/,
    /^(?:oldest|newest|difficulty|antigas|recentes|dificuldade)$/,
    {
      oldest: "antigas",
      newest: "recentes",
      difficulty: "dificuldade",
    },
  ],
];

export function query(
  input: URLSearchParams,
  section: string,
  toLegacy: boolean,
  fromLegacy: boolean,
) {
  const output = new URLSearchParams();

  for (const [key, value] of input) {
    const spec = parameters.find(
      ([name, old, sections]) =>
        key === (fromLegacy ? old : name) && sections.test(section),
    );
    if (!spec?.[3].test(value)) {
      return null;
    }

    const [name, old, , , translation] = spec;
    const pair = Object.entries(translation ?? {}).find(
      ([modern, legacy]) => value === (fromLegacy ? legacy : modern),
    );
    output.append(toLegacy ? old : name, pair?.[toLegacy ? 1 : 0] ?? value);
  }

  return output;
}
