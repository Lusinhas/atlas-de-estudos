export function identifier(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value)
  );
}

export function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function courseKey(course: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(course) || course.length > 108) {
    throw new Error("Disciplina inválida.");
  }

  return `surprise:${course}`;
}
