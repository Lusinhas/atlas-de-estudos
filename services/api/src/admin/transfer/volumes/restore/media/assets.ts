import { type Environment, invalid, type Row } from "../../../../../runtime";
import { inspect } from "../../../../media/inspect";
import { catalogKey } from "../../../../media/keys";
import { generations, storeObject, withGeneration } from "../../../../objects";
import { archivePath, type Entries } from "../../../archive";

export async function restoreAssets(env: Environment, records: Row[], files: Entries) {
  const items = records.map((row) => ({
    row,
    key: catalogKey(row.key),
    path: archivePath(row.path),
  }));
  const selected = await generations(
    env.DB,
    items.map((item) => item.key),
  );
  const assets: Row[] = [];

  for (const { row, key, path } of items) {
    const generation = selected.get(key);
    const bytes = files.get(path);

    if (
      !generation ||
      !bytes ||
      bytes.length !== row.bytes ||
      inspect(bytes).mime !== row.mime
    ) {
      invalid("O arquivo não corresponde aos metadados exportados.");
    }

    await storeObject(env.R2, generation.location, bytes, String(row.mime));
    assets.push(withGeneration(row, generation));
  }

  return assets;
}
