export const categoryLimit = 12;

export function searchParameters(term: string) {
  return new URLSearchParams({ busca: term, limite: String(categoryLimit) });
}
