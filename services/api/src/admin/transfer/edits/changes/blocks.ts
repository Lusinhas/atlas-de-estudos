export function blockReferences(original: unknown[], next: unknown[]) {
  const indices = new Map(original.map((block, i) => [JSON.stringify(block), i]));

  return next.map((block) => indices.get(JSON.stringify(block)) ?? block);
}
