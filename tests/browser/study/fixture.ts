export const booklet = "84000000-0000-4000-8000-000000000002";
export const lesson = "86000000-0000-4000-8000-000000000001";

export function questionId(number: number) {
  return `87000000-0000-4000-8000-${String(number).padStart(12, "0")}`;
}
