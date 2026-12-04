export function permutation(pairs: number[][], common: (value: number) => boolean) {
  const origins = new Set(pairs.map((pair) => pair[1]));
  const prints = new Set(pairs.map((pair) => pair[0]));

  return (
    origins.size === pairs.length &&
    prints.size === pairs.length &&
    pairs.every(
      ([print, origin], i) =>
        pairs[i]?.length === 2 &&
        print !== undefined &&
        origin !== undefined &&
        print !== origin &&
        common(print) &&
        common(origin) &&
        prints.has(origin),
    )
  );
}

export function valid(value: number, total: number) {
  return Number.isSafeInteger(value) && value > 0 && value <= total;
}

export function physicalPages(starts: number[][], total: number) {
  const pages: number[] = [];

  for (const [i, point] of starts.entries()) {
    const [first, page] = point;
    const end = starts[i + 1]?.[0] ?? total + 1;

    if (
      point.length !== 2 ||
      first !== pages.length + 1 ||
      !valid(first, total) ||
      !Number.isSafeInteger(page) ||
      page === undefined ||
      page <= 0 ||
      end <= first ||
      end > total + 1
    ) {
      return null;
    }

    pages.push(...Array<number>(end - first).fill(page));
  }

  if (pages.length !== total) {
    return null;
  }

  return pages;
}
