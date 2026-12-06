export function keyed<T>(values: T[]) {
  const occurrences = new Map<string, number>();

  return values.map((value) => {
    const identity = JSON.stringify(value) ?? "undefined";
    const count = occurrences.get(identity) ?? 0;

    occurrences.set(identity, count + 1);

    return { key: `${count}/${identity}`, value };
  });
}
