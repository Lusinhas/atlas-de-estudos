import { plainTextFromMarkup } from "@atlas/core/markup";

export function sheetTitle(input: string) {
  const value = plainTextFromMarkup(input).trim();
  const match = /^PROPOSTA(?:\s+(\d+))?$/u.exec(value);

  if (match) {
    return match[1] ? `Proposta ${match[1]}` : "Proposta";
  }

  if (/^COLETÂNEA DE TEXTOS$/u.test(value)) {
    return "Coletânea de textos";
  }

  if (/^COLETÂNEA COMUM A AMBAS AS PROPOSTAS$/u.test(value)) {
    return "Coletânea comum a ambas as propostas";
  }

  return input;
}

export function collectionTitle(title: string) {
  return /^coletânea(?:\s+de textos)?(?:\s+comum\s+(?:a ambas as|às duas)\s+propostas)?$/iu.test(
    plainTextFromMarkup(title).trim(),
  );
}

export function directed(title: string) {
  return /^(?:proposta(?:\s+\d+)?|orientaç(?:ão de escrita|ões gerais))$/iu.test(
    plainTextFromMarkup(title).trim(),
  );
}
