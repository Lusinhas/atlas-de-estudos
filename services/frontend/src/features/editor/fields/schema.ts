export const labels = {
  name: "Nome da instituição",
  shortName: "Sigla",
  examId: "Prova vinculada",
  number: "Número da questão",
  code: "Código da questão",
  kind: "Formato da questão",
  statement: "Enunciado",
  context: "Texto de apoio",
  answer: "Gabarito",
  choices: "Alternativas",
  moduleId: "Etapa vinculada",
  slug: "Identificador de URL",
  title: "Título",
  subtitle: "Subtítulo",
  content: "Conteúdo",
  publication: "Publicação da aula",
  year: "Ano",
  institutionId: "Instituição",
  theme: "Tema",
  phase: "Fase",
  booklet: "Caderno",
  alt: "Texto alternativo",
  caption: "Legenda",
  credit: "Crédito",
};

export type FieldName = keyof typeof labels;

export const fieldSets: Record<string, readonly FieldName[]> = {
  questions: [
    "examId",
    "number",
    "code",
    "kind",
    "statement",
    "context",
    "answer",
    "choices",
  ],
  lessons: ["moduleId", "slug", "title", "subtitle", "content", "publication"],
  essays: ["slug", "year", "title", "institutionId", "theme", "context"],
  exams: ["institutionId", "year", "title", "phase", "booklet"],
  institutions: ["name", "shortName", "slug"],
  assets: ["alt", "caption", "credit"],
};

export function inputType(name: FieldName) {
  switch (name) {
    case "number":
    case "year":
      return "number";
    case "statement":
    case "context":
    case "content":
      return "textarea";
    default:
      return "text";
  }
}
