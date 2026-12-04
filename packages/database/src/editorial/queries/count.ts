import type { Definition } from "../contracts";

export function countExisting(section: string, { fields, keys }: Definition) {
  const columns = fields.filter(({ column }) => keys.includes(column));
  const conditions = columns.map(
    ({ column }, i) => `x.${column} = json_extract(k.value, '$[${i}]')`,
  );

  return `SELECT count(*) AS updated FROM json_each(?) k
    JOIN ${section} x ON ${conditions.join(" AND ")}`;
}
