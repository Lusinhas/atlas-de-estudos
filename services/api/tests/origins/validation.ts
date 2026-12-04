export async function malformed(
  upload: (bases: unknown, status: number) => Promise<unknown>,
  hash: string,
) {
  const nine = Array.from({ length: 9 }, (_, i) => i.toString(16).repeat(64));

  for (const bases of [
    null,
    [],
    { ausente: [hash] },
    { orbita: [], ondas: [], extra: [] },
    { orbita: hash },
    { orbita: [hash, hash] },
    { orbita: [hash.slice(1)] },
    { orbita: [hash.toUpperCase()] },
    { orbita: [123] },
    { orbita: nine },
  ]) {
    await upload(bases, 400);
  }
}
