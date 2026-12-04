import { isCatalogKey } from "@atlas/storage/catalog";
import { invalid } from "../../runtime";

export function catalogKey(key: unknown) {
  if (typeof key !== "string" || !isCatalogKey(key)) {
    invalid("Chave pública de arquivo inválida.");
  }

  return key;
}
