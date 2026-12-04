export function collection(table: string, specification: string, extra: string[] = []) {
  const columns = specification.trim().split(/\s+/);
  const payload = [...fields("x", columns), ...extra].join(",");

  return { table, key: "x.id", columns, record: `json_object(${payload})` };
}

export function fields(alias: string, columns: string[]) {
  return columns.map((item) => {
    const column = item.replace(/^@/u, "");
    const value = `${alias}.${column}`;
    const expression = item.startsWith("@") ? `json(${value})` : value;

    return `'${property(column)}',${expression}`;
  });
}

export function property(column: string) {
  return column.replace(/_([a-z])/gu, (_, letter: string) => letter.toUpperCase());
}
