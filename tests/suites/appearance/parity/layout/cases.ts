import type { StateCase } from "~/appearance/parity/states";
import { notes } from "~/appearance/parity/states/reading";
import { screens } from "~/appearance/visual/cases";

const completion = 'main button:has-text("Marcar aula como concluída")';
const source = 'main details:has(> summary:has-text("Fontes da aula"))';
const notebook = 'main nav[aria-label="Ferramentas do caderno"]';
const records = 'main h2:text-is("Seus registros")';
const examSearch = 'main form:has(input[name="anos"]) button[type="submit"]';
const examList = 'main ul[aria-label="Cadernos de prova"]';
const writing = [
  [
    "redacoes",
    screens.redacoes,
    "Buscar propostas",
    'main ul:has(a[href^="/redacoes/"]) >> nth=0',
  ],
  [
    "modelos",
    screens.modelos,
    "Buscar modelos",
    'main ul[aria-label="Modelos de redação"]',
  ],
  [
    "repertorios",
    screens.repertorios,
    "Buscar repertório",
    "main details summary:visible >> nth=0",
  ],
] as const;

export const layoutCases: StateCase[] = [
  {
    name: "espaco-anotacoes-fechadas",
    path: screens.leitura,
    steps: [],
    state: `${notes}:not([open])`,
    regions: [],
    dividers: [
      { name: "divisoria-antes-da-conclusao", before: notes, after: completion },
    ],
    gaps: [
      { name: "notas-conclusao", before: notes, after: completion },
      { name: "fontes-notas", before: source, after: notes },
    ],
  },
  {
    name: "espaco-anotacoes-abertas",
    path: screens.leitura,
    steps: [{ method: "click", target: `${notes} > summary` }],
    state: `${notes}[open]`,
    regions: [],
    dividers: [
      { name: "divisoria-antes-da-conclusao", before: notes, after: completion },
    ],
    gaps: [{ name: "notas-conclusao", before: notes, after: completion }],
  },
  {
    name: "espaco-caderno",
    path: screens.caderno,
    steps: [],
    state: notebook,
    regions: [],
    gaps: [{ name: "ferramentas-registros", before: notebook, after: records }],
  },
  {
    name: "espaco-lista-provas",
    path: screens.provas,
    steps: [],
    state: examSearch,
    regions: [],
    gaps: [{ name: "buscar-cadernos", before: examSearch, after: examList }],
  },
  ...writing.map(([name, path, action, list]) => {
    const submit = `main form button:text-is("${action}")`;
    return {
      name: `espaco-lista-${name}`,
      path,
      steps: [],
      state: submit,
      regions: [],
      gaps: [{ name: "buscar-resultados", before: submit, after: list }],
    };
  }),
  {
    name: "espaco-leitura",
    path: screens.leitura,
    steps: [],
    state: "main article h2:visible >> nth=0",
    regions: [],
    gaps: [
      {
        name: "titulo-conteudo",
        before: "main article h2:visible >> nth=0",
        after: "main article p:visible >> nth=0",
      },
    ],
  },
  {
    name: "espaco-curso",
    path: screens.curso,
    steps: [],
    state: "main details summary:visible >> nth=0",
    regions: [],
    gaps: [
      {
        name: "etapas-primeira",
        before: "main h2:visible >> nth=0",
        after: "main details summary:visible >> nth=0",
      },
    ],
  },
];
