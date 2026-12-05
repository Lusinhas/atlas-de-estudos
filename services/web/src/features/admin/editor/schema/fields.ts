import { institution, slug, title, year } from "./common";
import type { EditorSection, Field } from "./types";

export const fields: Record<EditorSection, readonly Field[]> = {
  questoes: [
    {
      key: "examId",
      label: "Prova vinculada",
      kind: "option",
      options: "/exams",
      required: true,
    },
    { key: "number", label: "Número da questão", kind: "number", required: true },
    { key: "code", label: "Código da questão", kind: "string", limit: 120 },
    {
      key: "kind",
      label: "Formato da questão",
      kind: "choice",
      choices: ["objetiva", "discursiva"],
      blank: "reject",
    },
    { key: "statement", label: "Enunciado", kind: "document", required: true },
    { key: "context", label: "Texto de apoio", kind: "document" },
    {
      key: "answer",
      label: "Gabarito",
      kind: "choice",
      choices: ["A", "B", "C", "D", "E"],
    },
  ],
  aulas: [
    {
      key: "moduleId",
      label: "Etapa vinculada",
      kind: "option",
      options: "/modules",
      required: true,
    },
    slug,
    title,
    { key: "subtitle", label: "Subtítulo", kind: "string", limit: 360 },
    { key: "content", label: "Conteúdo", kind: "document", required: true },
  ],
  provas: [
    { ...institution, required: true },
    year,
    title,
    { key: "phase", label: "Fase", kind: "string", blank: "empty", limit: 120 },
    { key: "booklet", label: "Caderno", kind: "string", blank: "empty", limit: 120 },
  ],
  redacoes: [
    slug,
    year,
    title,
    institution,
    { key: "theme", label: "Tema", kind: "string", required: true, limit: 600 },
    { key: "context", label: "Textos motivadores", kind: "document", required: true },
  ],
};

export function editorSection(value: string): value is EditorSection {
  return Object.hasOwn(fields, value);
}
