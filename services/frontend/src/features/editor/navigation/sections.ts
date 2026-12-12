import type { EditorState } from "~/features/editor/session/state";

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
    "essay",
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
    "Importar e exportar",
    "sync",
    "Importe um pacote de conteúdo ou baixe o acervo em volumes.",
  ],
  auditoria: [
    "Auditoria",
    "history",
    "Consulte o histórico de alterações do acervo e de entradas da equipe.",
  ],
  estudantes: [
    "Contas",
    "account",
    "Crie contas e defina o cargo e o acesso de estudantes e da equipe.",
  ],
  politicas: [
    "Políticas de acesso",
    "shield",
    "Defina quem pode ler o acervo, criar contas e precisa confirmar o e-mail.",
  ],
  secoes: [
    "Seções do site",
    "show",
    "Escolha quais seções do site ficam abertas para os estudantes.",
  ],
  identidade: [
    "Identidade do site",
    "identification",
    "Escolha o nome e o ícone que identificam o site em todas as páginas.",
  ],
  conta: [
    "Conta editorial",
    "key",
    "Altere a senha usada para entrar na área editorial ou encerre a sessão.",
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

export const inlineCreates: Section[] = ["instituicoes", "arquivos"];

export const creatable: Section[] = [...collections, ...inlineCreates];

export function createHref(key: Section) {
  return inlineCreates.includes(key) ? `/admin/${key}#criar` : `/admin/${key}/novo`;
}

export function section(state: EditorState) {
  return Object.hasOwn(sections, state.section)
    ? (state.section as Section)
    : undefined;
}
