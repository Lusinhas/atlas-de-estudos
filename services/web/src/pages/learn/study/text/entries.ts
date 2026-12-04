export function labeled<T>(items: T[], label: (item: T) => string) {
  const occurrences = new Map<string, number>();

  return items.map((value, index) => {
    const name = label(value);
    const ordinal = (occurrences.get(name) ?? 0) + 1;
    occurrences.set(name, ordinal);

    return { key: `${ordinal}:${name}`, index, value };
  });
}

export function lines(items: string[]) {
  return labeled(items, (text) => text);
}
