export const origin = "https://atlas.example";

export function located(
  position: number,
  total: number,
  previous: { id: string; page: number } | null,
  next: { id: string; page: number } | null,
) {
  return { position, total, pageSize: 18, previous, next };
}
