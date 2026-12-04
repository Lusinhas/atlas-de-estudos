export function gaps(numbers: number[], end: number, start: number): string[] {
  const result: string[] = [];

  for (const value of numbers) {
    if (start < value) {
      result.push(format(start, value - 1));
    }

    start = value + 1;
  }

  if (start <= end) {
    result.push(format(start, end));
  }

  return result;
}

function format(start: number, end: number) {
  return start === end ? String(start) : `${start}–${end}`;
}
