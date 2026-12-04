const namespaces = ["sub", "unidade", "estrategias", "ampliacao"];

export function normalizeSlug(value: string): string {
  return value.replace(/-{2,}/g, "-");
}

export function lessonPublicSlug(internalSlug: string, courseSlug: string): string {
  const namespace = namespaces.find((name) => internalSlug.startsWith(`${name}--`));
  const qualified = namespace ? internalSlug.slice(namespace.length + 2) : internalSlug;
  const prefix = `${courseSlug}--`;

  return normalizeSlug(
    qualified.startsWith(prefix) ? qualified.slice(prefix.length) : qualified,
  );
}

export function lessonSlugCandidates(courseSlug: string, publicSlug: string): string[] {
  const qualified = `${courseSlug}--${publicSlug}`;
  const options = new Set([publicSlug, qualified]);

  for (const namespace of namespaces) {
    options.add(`${namespace}--${qualified}`);
    options.add(`${namespace}--${publicSlug}`);
  }

  return Array.from(options);
}
