export function generateVaultKey(): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(32));
}

export function copySecret(key: Uint8Array): Uint8Array<ArrayBuffer> {
  if (key.byteLength !== 32) {
    throw new Error("Chave de sincronização inválida.");
  }

  return new Uint8Array(key);
}

export async function digest(data: Uint8Array<ArrayBuffer>) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", data));
}
