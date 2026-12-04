export function countTotal(rows?: readonly unknown[]): number {
  const row = rows?.[0];

  if (!row || typeof row !== "object" || rows?.length !== 1) {
    throw new Error("O D1 retornou uma contagem incompleta.");
  }

  const columns: unknown[] = Object.values(row);
  const value = columns[0];

  if (
    columns.length !== 1 ||
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    throw new Error("O D1 retornou uma contagem inválida.");
  }

  return value;
}
