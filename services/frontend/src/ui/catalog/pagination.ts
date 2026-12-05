export function pageWindow(page: number, last: number) {
  return [...new Set([1, page - 1, page, page + 1, last])]
    .filter((value) => value >= 1 && value <= last)
    .sort((left, right) => left - right);
}
