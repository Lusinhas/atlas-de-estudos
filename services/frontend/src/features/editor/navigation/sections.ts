import { type EditorState, managesStudents } from "~/features/editor/session/state";

export const sections = {
  categorias: [
    "Categorias",
    "compass",
    "Crie as categorias que agrupam as disciplinas e escolha o ícone de cada uma.",
  ],
  disciplinas: [
    "Disciplinas",
    "book",
    "Cadastre as disciplinas de cada categoria com descrição, ordem e ícone.",
  ],
  etapas: [
    "Etapas",
    "track",
    "Divida cada disciplina em etapas para organizar as aulas.",
  ],
  aulas: ["Aulas", "lesson", "Revise leituras e organize aulas por curso e unidade."],
  questoes: [
    "Questões",
    "question",
    "Edite enunciados, alternativas, gabaritos e resoluções.",
  ],
  redacoes: [
    "Redações",
    "edit",
    "Gerencie temas, propostas de escrita e textos de apoio.",
  ],
  provas: ["Provas", "exam", "Consulte e edite os cadernos de cada instituição."],
  instituicoes: [
    "Instituições",
    "bookmark",
    "Cadastre as instituições que identificam as provas e as propostas de redação.",
  ],
  arquivos: [
    "Arquivos",
    "externalFile",
    "Envie imagens e revise descrições, legendas e créditos.",
  ],
  transferir: [
    "Importação e exportação",
    "sync",
    "Importe um pacote de conteúdo ou baixe o acervo.",
  ],
  auditoria: ["Auditoria", "history", "Consulte o histórico de alterações no acervo."],
  estudantes: [
    "Contas e acesso",
    "shield",
    "Gerencie as contas e as permissões de acesso ao Atlas.",
  ],
} as const;

export type Section = keyof typeof sections;

export const areas: Partial<Record<Section, string>> = {
  categorias: "study",
  disciplinas: "study",
  etapas: "study",
  aulas: "study",
  questoes: "questions",
  redacoes: "writing",
  provas: "exams",
};

export const collections: Section[] = [
  "categorias",
  "disciplinas",
  "etapas",
  "aulas",
  "questoes",
  "redacoes",
  "provas",
];
const utilities: Section[] = ["instituicoes", "arquivos", "transferir"];
const administration: Section[] = ["auditoria", "estudantes"];

export function groups(state: EditorState): [string, Section[]][] {
  const entries: [string, Section[]][] = [
    ["Coleções", collections],
    ["Ferramentas", utilities],
  ];

  return managesStudents(state)
    ? [...entries, ["Administração", administration]]
    : entries;
}

export function tools(state: EditorState) {
  return groups(state).flatMap(([, keys]) =>
    keys.filter((key) => !collections.includes(key)),
  );
}

export function section(state: EditorState) {
  return Object.hasOwn(sections, state.section)
    ? (state.section as Section)
    : undefined;
}
