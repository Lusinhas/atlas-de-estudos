export function metadata(title: string, description?: string) {
  const tags: Array<{ title: string } | { name: string; content: string }> = [
    { title: `${title} · Atlas de Estudos` },
  ];

  if (description) {
    tags.push({ name: "description", content: description });
  }

  return tags;
}
