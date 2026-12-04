import { invalid, isRow } from "../../../../runtime";
import { signature } from "./identity";

export function lessonBases(value: unknown, keys: ReadonlySet<string>) {
  const bases = new Map<string, string[]>();

  if (value === undefined) {
    return bases;
  }

  if (!isRow(value) || Object.keys(value).length > keys.size) {
    invalid("Informe as versões de origem somente para aulas deste pacote.");
  }

  for (const [key, hashes] of Object.entries(value)) {
    if (!keys.has(key) || !validHashes(hashes)) {
      invalid("Cada aula admite até oito assinaturas de origem distintas.");
    }

    bases.set(key, hashes);
  }

  return bases;
}

function validHashes(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= 8 &&
    value.every(signature) &&
    new Set(value).size === value.length
  );
}
