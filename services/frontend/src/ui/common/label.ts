export function labelled(label: string) {
  const trimmed = label.trimEnd();

  return trimmed.endsWith(":") ? trimmed : `${trimmed}:`;
}
