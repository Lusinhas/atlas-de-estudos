import { plainText, type SourcePackage } from "../../runtime";
import { fields, identity, type References, Table } from "../schema";

export function curriculum(source: SourcePackage, refs: References) {
  const created_at = source.manifest.createdAt;
  const courses = source.courses.map((row) => ({
    id: identity("course", row.slug),
    ...fields(row, "slug", "title", "area", "description", "level", "position"),
    cover_asset_id: null,
    created_at,
  }));
  const modules = source.modules.map((row) => ({
    id: identity("module", row.courseSlug + "/" + row.slug),
    course_id: refs.id("course", row.courseSlug),
    ...fields(row, "slug", "title", "description", "position"),
    created_at,
  }));

  return [new Table("courses", courses), new Table("modules", modules)];
}

export function lessons(source: SourcePackage, refs: References) {
  const rows = source.lessons.map((row) => {
    const search = plainText(row.content);
    const text = [row.title, row.subtitle, search].join(" ");
    const words = text.split(/\s+/).filter(Boolean).length;

    return {
      id: identity("lesson", row.slug),
      module_id: refs.id("module", row.courseSlug + "/" + row.moduleSlug),
      ...fields(
        row,
        "sourceKey",
        "kind",
        "slug",
        "title",
        "subtitle",
        "content",
        "position",
      ),
      search_text: search,
      cover_asset_id: null,
      reading_minutes: Math.max(1, Math.ceil(words / 200)),
      published_at: row.publishedAt ?? source.manifest.createdAt,
      created_at: source.manifest.createdAt,
    };
  });
  const links = source.courseLessons.map((row) => ({
    course_id: refs.id("course", row.courseSlug),
    lesson_id: refs.id("lesson", row.lessonSlug),
    position: row.position,
  }));

  return [new Table("lessons", rows), new Table("course_lessons", links)];
}
