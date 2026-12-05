export function stageDescription(description: string | null, titles: string[]) {
  const text = description?.trim();
  const boundary = text?.match(/^Etapa até (.+)$/u)?.[1];

  if (boundary && titles.some((title) => clean(title) === clean(boundary))) {
    return;
  }

  return text;
}

function clean(text: string) {
  return text.trim().replace(/[.!?]+$/u, "");
}
