export function canonicalValue(value: unknown): unknown {
  const encoded = JSON.stringify(value);

  if (encoded === undefined || encoded === "null") {
    throw new Error("Registro de estudo vazio.");
  }

  if (new TextEncoder().encode(encoded).length > 149_980) {
    throw new Error("Este registro ultrapassa o tamanho permitido para sincronização.");
  }

  return JSON.parse(encoded);
}
