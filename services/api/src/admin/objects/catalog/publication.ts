import { Failure, type Row } from "../../../runtime";
import { currentGeneration } from "./generation";

export function register(db: D1Database, record: Row) {
  return db
    .prepare(`INSERT INTO assets(id,key,bucket,mime,bytes,alt,caption,credit,
    width,height,source_path,created_at,object_key)
    SELECT CASE WHEN ${currentGeneration} THEN json_extract(j.value,'$.id') END,
      json_extract(j.value,'$.key'),json_extract(j.value,'$.bucket'),
      json_extract(j.value,'$.mime'),json_extract(j.value,'$.bytes'),
      json_extract(j.value,'$.alt'),json_extract(j.value,'$.caption'),
      json_extract(j.value,'$.credit'),json_extract(j.value,'$.width'),
      json_extract(j.value,'$.height'),json_extract(j.value,'$.sourcePath'),
      json_extract(j.value,'$.createdAt'),json_extract(j.value,'$.objectKey')
    FROM json_each(?) j`)
    .bind(JSON.stringify([record]));
}

export function mediaConflict(error: unknown): never {
  if (String(error).toLowerCase().includes("constraint")) {
    throw new Failure(
      409,
      "ASSET_CONFLICT",
      "O cadastro da mídia mudou. Repita a operação.",
    );
  }

  throw error;
}
