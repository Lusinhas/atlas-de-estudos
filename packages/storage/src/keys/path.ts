const maximumLength = 512;

export function storageKey(parts: readonly string[]): string | null {
  if (!parts.length || parts.length > (maximumLength + 1) / 2) {
    return null;
  }

  let length = parts.length - 1;

  for (const part of parts) {
    if (!validSegment(part) || part.length > maximumLength - length) {
      return null;
    }

    length += part.length;
  }

  return parts.join("/").replace(/^midia(?=\/|$)/, "media");
}

export function isStorageKey(key: string): boolean {
  return (
    typeof key === "string" &&
    key.length <= maximumLength &&
    key.split("/").every(validSegment)
  );
}

export function isCatalogKey(key: string): boolean {
  return isStorageKey(key) && key !== "midia" && !key.startsWith("midia/");
}

export function requireCatalogKey(key: string): void {
  if (!isCatalogKey(key)) {
    throw new TypeError(`Chave incompatível com a rota pública do acervo: ${key}`);
  }
}

export function assetUrl(key: string): string {
  if (!isStorageKey(key)) {
    throw new TypeError("Chave de arquivo inválida.");
  }

  return `/api/acervo/${key.replace(/^media\//, "midia/")}`;
}

function validSegment(part: string): boolean {
  return (
    typeof part === "string" &&
    part.length > 0 &&
    part.length <= maximumLength &&
    part !== "." &&
    part !== ".." &&
    !/[^A-Za-z0-9_.-]/.test(part)
  );
}
