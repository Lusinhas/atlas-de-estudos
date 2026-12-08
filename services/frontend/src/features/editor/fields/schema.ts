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
  courseId: "Disciplina",
  area: "Categoria",
  slug: "Identificador na URL",
  title: "Título",
  subtitle: "Subtítulo",
  description: "Descrição",
  content: "Conteúdo",
  publication: "Publicação da aula",
  year: "Ano",
  position: "Posição na lista",
  institutionId: "Instituição",
  theme: "Tema",
  phase: "Fase",
  booklet: "Caderno",
  alt: "Texto alternativo",
  caption: "Legenda",
  credit: "Crédito",
  sourceUrl: "Endereço da fonte",
  icon: "Ícone",
  check: "Pergunta rápida",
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
  lessons: ["moduleId", "slug", "title", "subtitle", "content", "check", "publication"],
  essays: ["title", "slug", "year", "institutionId", "theme", "context", "sourceUrl"],
  exams: ["institutionId", "year", "title", "phase", "booklet"],
  institutions: ["name", "shortName", "slug"],
  assets: ["alt", "caption", "credit"],
  areas: ["name", "slug", "description", "position", "icon"],
  courses: ["title", "slug", "area", "description", "position", "icon"],
  modules: ["courseId", "title", "slug", "description", "position"],
};

export const requiredFields: Record<string, readonly FieldName[]> = {
  areas: ["name", "slug"],
  courses: ["title", "slug", "area"],
  modules: ["courseId", "title", "slug"],
};

const renamed: Record<string, Partial<Record<FieldName, string>>> = {
  essays: { context: "Textos de apoio" },
  areas: { name: "Nome da categoria" },
  courses: { title: "Nome da disciplina" },
  modules: { title: "Nome da etapa" },
};

const spans: Record<string, readonly FieldName[]> = {
  "span-2": ["number", "year", "position"],
  "span-4": ["examId", "moduleId", "courseId", "area"],
  wide: ["title", "subtitle", "name", "theme", "alt", "caption", "credit", "sourceUrl"],
};

const rows: Partial<Record<FieldName, number>> = {
  statement: 6,
  context: 5,
  content: 14,
  description: 3,
};

export function fieldLabel(name: FieldName, resource = "") {
  return renamed[resource]?.[name] ?? labels[name];
}

export function inputType(name: FieldName) {
  switch (name) {
    case "number":
    case "year":
    case "position":
      return "number";
    case "sourceUrl":
      return "url";
    case "statement":
    case "context":
    case "content":
      return "textarea";
    case "description":
      return "memo";
    default:
      return "text";
  }
}

export function fieldSpan(name: FieldName) {
  if (["textarea", "memo"].includes(inputType(name))) {
    return "wide";
  }

  return Object.keys(spans).find((span) => spans[span].includes(name));
}

export function fieldRows(name: FieldName) {
  return rows[name] ?? 6;
}
