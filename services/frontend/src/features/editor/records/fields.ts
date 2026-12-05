import type { SectionName } from "../access";

type InputKind = "text" | "integer" | "document" | "json" | "url";

export interface Field {
  key: string;
  title: string;
  kind: InputKind;
  required?: boolean;
}

const field = (
  key: string,
  title: string,
  kind: InputKind = "text",
  required = false,
): Field => ({ key, title, kind, required });

const title = field("title", "Título", "text", true);
const slug = field("slug", "Identificador na URL", "text", true);
const year = field("year", "Ano", "integer", true);
const source = field("sourceUrl", "Endereço da fonte", "url");
const institution = field("institutionId", "Identificador da instituição");
const kind = field("kind", "Tipo");
const advanced = field("metadata", "Metadados em JSON", "json");

const definitions: Partial<Record<SectionName, Field[]>> = {
  lessons: [
    title,
    slug,
    field("moduleId", "Identificador do módulo", "text", true),
    kind,
    field("subtitle", "Subtítulo"),
    field("content", "Conteúdo", "document", true),
    field("readingMinutes", "Tempo de leitura em minutos", "integer"),
    field("position", "Ordem", "integer"),
    field("publishedAt", "Publicação (ISO 8601)"),
  ],
  questions: [
    field("examId", "Identificador da prova", "text", true),
    field("number", "Número", "integer", true),
    field("code", "Código da questão"),
    kind,
    field("difficulty", "Dificuldade"),
    field("subjectId", "Identificador do assunto"),
    field("statement", "Enunciado", "document", true),
    field("context", "Contexto", "document"),
    field("choices", "Alternativas em JSON", "json"),
    field("answer", "Gabarito"),
    field("solution", "Resolução em JSON", "json"),
    source,
  ],
  essays: [
    title,
    slug,
    year,
    institution,
    field("theme", "Tema", "text", true),
    field("context", "Textos de apoio", "document"),
    source,
  ],
  exams: [
    title,
    year,
    { ...institution, required: true },
    kind,
    field("phase", "Fase"),
    field("booklet", "Caderno"),
    source,
    field("answerUrl", "Endereço do gabarito", "url"),
    advanced,
  ],
  assets: [
    field("alt", "Descrição da imagem"),
    field("caption", "Legenda"),
    field("credit", "Crédito"),
  ],
};

export function fields(section: SectionName) {
  return definitions[section] ?? [];
}
