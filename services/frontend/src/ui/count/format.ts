const numbers = new Intl.NumberFormat("pt-BR");

export function formatCount(value: number) {
  return numbers.format(value);
}

export function count(value: number | undefined, singular: string, plural: string) {
  const total = value ?? 0;

  return `${formatCount(total)} ${total === 1 ? singular : plural}`;
}
