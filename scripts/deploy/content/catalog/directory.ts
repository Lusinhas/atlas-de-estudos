import { fullName } from "../../institutions/names";
import { type Asset, bucketName } from "../../runtime";
import { type Bank, fields, identity, type References, Table } from "../schema";

export function directory(source: Bank, refs: References) {
  const created_at = source.manifest.createdAt;
  const institutions = source.institutions.map((row) => ({
    id: identity("institution", row.slug),
    ...fields(row, "slug", "shortName"),
    name: fullName(row),
    created_at,
  }));
  const subjects = source.subjects.map((row) => ({
    id: identity("subject", row.slug),
    ...fields(row, "slug", "name", "area", "position"),
    parent_id: refs.id("subject", row.parentSlug),
    created_at,
  }));

  return [new Table("institutions", institutions), new Table("subjects", subjects)];
}

export function exams(source: Bank, refs: References) {
  const rows = source.exams.map((row) => ({
    id: identity("exam", row.sourceKey),
    institution_id: refs.institution(row.institutionSlug),
    ...fields(row, "sourceKey", "year", "phase", "booklet", "kind", "title"),
    ...fields(row, "sourceUrl", "answerUrl", "questionCount", "metadata"),
    created_at: source.manifest.createdAt,
  }));

  return new Table("exams", rows);
}

export function assets(source: { assets: Asset[]; manifest: Bank["manifest"] }) {
  const bucket = bucketName();
  const rows = source.assets.map((row) => ({
    id: identity("asset", row.key),
    ...fields(row, "key", "sourcePath", "mime", "width", "height", "bytes"),
    ...fields(row, "alt", "caption", "credit"),
    bucket,
    blurhash: null,
    created_at: source.manifest.createdAt,
  }));

  return new Table("assets", rows);
}
