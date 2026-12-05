export type EditorSection = "questoes" | "aulas" | "provas" | "redacoes";

export type Field = {
  key: string;
  label: string;
  kind: "string" | "number" | "document" | "option" | "choice";
  options?: string;
  choices?: readonly string[];
  blank?: "empty" | "reject";
  required?: boolean;
  limit?: number;
};

export type EditorialRecord = Record<string, unknown> & {
  id: string;
  revision: string;
};
