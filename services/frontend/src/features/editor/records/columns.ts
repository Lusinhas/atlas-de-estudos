import { iconSummary } from "~/features/editor/icons/choice";
import {
  publication,
  type Row,
  type Tag,
  transcription,
} from "~/features/editor/session/state";
import { institution, text } from "./display";

export interface Jump {
  text: string;
  href: string;
  label: string;
}

export type Value = string | Tag | Jump | undefined;

export interface Column {
  label: string;
  numeric?: boolean;
  value: (item: Row, href: string) => Value;
}

const fileKinds: Record<string, string> = {
  "image/svg+xml": "Imagem SVG",
  "image/png": "Imagem PNG",
  "image/jpeg": "Imagem JPEG",
  "image/webp": "Imagem WebP",
  "image/gif": "Imagem GIF",
  "image/avif": "Imagem AVIF",
  "application/pdf": "Documento PDF",
};

const questionKinds: Record<string, string> = {
  objetiva: "Objetiva",
  discursiva: "Discursiva",
  somatorio: "Somatório",
};

const lessonKinds: Record<string, string> = {
  base: "Aula",
  unit: "Guia de unidade",
  sub: "Aprofundamento da unidade",
  advanced: "Aprofundamento",
  extension: "Extensão",
  exam: "Problemas de prova",
  strategy: "Estratégia de prova",
};

const plain = (key: string) => (item: Row) => text(item[key]);

const units = {
  disciplinas: ["courseCount", "disciplina", "disciplinas"],
  etapas: ["moduleCount", "etapa", "etapas"],
} as const;

const titles: Record<string, string> = {
  categorias: "Categoria",
  disciplinas: "Disciplina",
  etapas: "Etapa",
  aulas: "Aula",
  questoes: "Questão",
  redacoes: "Proposta",
  provas: "Prova",
  instituicoes: "Instituição",
  arquivos: "Arquivo",
};

const sheets: Record<string, Column[]> = {
  categorias: [
    { label: "Ícone", value: (item) => iconSummary(item) },
    { label: "Disciplinas", value: children("disciplinas") },
    { label: "Assuntos", numeric: true, value: plain("subjectCount") },
  ],
  disciplinas: [
    { label: "Categoria", value: (item) => text(item.areaName || item.area) },
    { label: "Ícone", value: (item) => iconSummary(item) },
    { label: "Etapas", value: children("etapas") },
  ],
  etapas: [
    { label: "Disciplina", value: plain("courseTitle") },
    { label: "Aulas", numeric: true, value: plain("lessonCount") },
  ],
  aulas: [
    { label: "Disciplina", value: plain("courseTitle") },
    { label: "Etapa", value: plain("moduleTitle") },
    { label: "Formato", value: (item) => label(lessonKinds, item.kind) },
    { label: "Situação", value: (item) => publication(item) },
  ],
  questoes: [
    { label: "Prova", value: source },
    { label: "Formato", value: (item) => label(questionKinds, item.kind) },
    { label: "Conferência", value: (item) => transcription(item) },
  ],
  redacoes: [
    { label: "Instituição", value: institution },
    { label: "Ano", numeric: true, value: plain("year") },
    { label: "Conferência", value: (item) => transcription(item) },
  ],
  provas: [
    { label: "Instituição", value: institution },
    { label: "Ano", numeric: true, value: plain("year") },
    { label: "Fase", value: plain("phase") },
    { label: "Questões", numeric: true, value: plain("questionCount") },
  ],
  instituicoes: [
    { label: "Sigla", value: plain("shortName") },
    { label: "Identificador", value: plain("slug") },
  ],
  arquivos: [
    { label: "Tipo", value: fileKind },
    { label: "Crédito", value: plain("credit") },
  ],
};

export function columns(section: string) {
  return { title: titles[section] ?? "Registro", cells: sheets[section] ?? [] };
}

export function rowActions(section: string, item: Row): Jump[] {
  const name = text(item.name || item.title);

  if (section === "categorias" && item.slug) {
    const query = new URLSearchParams({ categoria: text(item.slug) });
    const href = `/admin/disciplinas/novo?${query}`;

    return [{ text: "Nova disciplina", href, label: `Nova disciplina em ${name}` }];
  }

  if (section === "disciplinas" && item.id) {
    const query = new URLSearchParams({ disciplina: text(item.id) });
    const href = `/admin/etapas/novo?${query}`;

    return [{ text: "Nova etapa", href, label: `Nova etapa em ${name}` }];
  }

  return [];
}

function children(kind: keyof typeof units) {
  const [field, single, plural] = units[kind];

  return (item: Row, href: string): Value => {
    const total = text(item[field]);
    const name = text(item.name || item.title);
    const count = `${total} ${total === "1" ? single : plural}`;

    return total
      ? { text: count, href: `${href}#${kind}`, label: `Ver ${count} de ${name}` }
      : undefined;
  };
}

function label(names: Record<string, string>, kind: unknown) {
  const key = text(kind);

  return Object.hasOwn(names, key) ? names[key] : undefined;
}

function source(item: Row) {
  return [institution(item), text(item.year ?? item.examYear)]
    .filter(Boolean)
    .join(" ");
}

function fileKind(item: Row) {
  const mime = text(item.mime || item.contentType);

  return label(fileKinds, mime) ?? mime;
}
