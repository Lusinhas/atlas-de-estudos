import { documentKind } from "@atlas/core/citations";

export function documentLabel(href: string) {
  const labels = {
    pdf: "Abrir PDF da prova",
    archive: "Abrir arquivo da prova",
    website: "Consultar prova original",
  };

  return labels[documentKind(new URL(href))];
}
