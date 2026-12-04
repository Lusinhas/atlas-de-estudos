export function numbers(input: string | undefined) {
  if (input === undefined) {
    return;
  }

  const result = new Set<number>();

  for (const part of input.split(",")) {
    const match = /^(\d+)(?:-(\d+))?$/.exec(part.trim());

    if (!match) {
      throw new Error("Use números ou intervalos como 1,4-8.");
    }

    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);

    if (start < 1 || end < start || end > 100000) {
      throw new Error(`Intervalo numérico inválido: ${part}`);
    }

    for (let i = start; i <= end; i++) {
      result.add(i);
    }
  }

  return [...result].sort((a, b) => a - b);
}
