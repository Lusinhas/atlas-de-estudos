import { collection } from "../collections";

export function editorialProjection(section: string) {
  const { fields, keys } = collection(section);
  const columns = keys.map((key) => `x.${key}`);
  const key =
    columns.length === 1 ? columns.join("") : `json_array(${columns.join(",")})`;
  const pairs = fields.map(({ property, column }) => `'${property}',x.${column}`);

  return { table: section, key, record: `json_object(${pairs.join(",")})` };
}
