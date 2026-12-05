import { documentKind } from "@atlas/core/citations";
import { createContext, useContext } from "react";
import { attachment, route } from "@/application/data/navigation/paths";

export const SavedQuestions = createContext<ReadonlySet<string> | undefined>(undefined);

export function originCaption(href?: string) {
  if (!href) {
    return "Questão de origem";
  }

  const kind = documentKind(new URL(href));
  const labels = { pdf: "PDF da prova", archive: "Arquivo da prova", website: "Fonte" };

  return `Questão de origem · ${labels[kind]}`;
}

export function useOriginal(id: string | null, sourceUrl?: string | null) {
  const saved = useContext(SavedQuestions);

  if (id && (!saved || saved.has(id))) {
    return { to: saved ? `#questao-${id}` : route("questoes", id) };
  }

  return { href: attachment(sourceUrl) };
}
