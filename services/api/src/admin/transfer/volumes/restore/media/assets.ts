import { type Environment, invalid, type Row } from "../../../../../runtime";
import { inspect } from "../../../../media/inspect";
import { catalogKey } from "../../../../media/keys";
import { planObjects } from "../../../../objects";
import { archivePath, type Entries } from "../../../archive";

export function restoreAssets(env: Environment, records: Row[], files: Entries) {
  const assets = records.map((row) => {
    const key = catalogKey(row.key);
    const bytes = files.get(archivePath(row.path));

    if (!bytes || bytes.length !== row.bytes || inspect(bytes).mime !== row.mime) {
      invalid("O arquivo não corresponde aos metadados exportados.");
    }

    return {
      record: row,
      key,
      bytes,
      mime: String(row.mime),
    };
  });

  return planObjects(env, assets);
}
