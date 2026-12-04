import type { Row } from "../../content/schema";

export function insertAfter(
  rows: Row[],
  group: string,
  key: string,
  parent: Row,
  child: Row,
) {
  const position = Number(parent.position);
  let last = position;
  const tail = rows.filter(
    (row) =>
      row !== child &&
      row[group] === parent[group] &&
      (Number(row.position) > position ||
        (row.position === position && String(row[key]) > String(parent[key]))),
  );
  tail.sort((a, b) => Number(a.position) - Number(b.position) || compare(a, b, key));
  child.position = ++last;

  for (const row of tail) {
    last = Math.max(last + 1, Number(row.position));
    row.position = last;
  }
}

function compare(a: Row, b: Row, key: string) {
  return String(a[key]) < String(b[key]) ? -1 : 1;
}
