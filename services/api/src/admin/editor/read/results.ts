import { questionDetail } from "../../../archive/practice";
import { assets } from "../../../media";
import { first, institution, missing, object, unpack } from "../../../runtime";
import { type Resource, table } from "../write/schemas";

const course = object("c", { id: "id", slug: "slug", title: "title", area: "area" });

const module = object("m", { id: "id", slug: "slug", title: "title" });

export const joins = {
  lessons: "JOIN modules m ON m.id=x.module_id JOIN courses c ON c.id=m.course_id",
  essays: "LEFT JOIN institutions i ON i.id=x.institution_id",
  exams: "JOIN institutions i ON i.id=x.institution_id",
  questions: `
    JOIN exams e ON e.id=x.exam_id JOIN institutions i ON i.id=e.institution_id
    LEFT JOIN subjects s ON s.id=x.subject_id
    LEFT JOIN subjects t ON t.id=x.topic_id
  `,
};

const extras = {
  lessons: `${module} AS module,${course} AS course`,
  essays: `${institution} AS institution`,
  exams: `${institution} AS institution`,
  questions: "s.slug AS subjectSlug,t.slug AS topicSlug",
};

export function camel(row: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(row).map(([k, v]) => [
      k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()),
      v,
    ]),
  );
}

export async function details(db: D1Database, resource: Resource, id: string) {
  const row = await first(
    db,
    `SELECT x.*,${extras[resource]} FROM ${table(resource)} x
    ${joins[resource]} WHERE x.id=?`,
    id,
  );

  if (!row) {
    missing();
  }

  const item = unpack(camel(row), [
    "module",
    "course",
    "content",
    "context",
    "institution",
    "metadata",
    "statement",
  ]);

  if (resource === "questions") {
    const detail = await questionDetail(db, id, "editor");

    return {
      question: {
        ...item,
        ...detail,
        choices: detail.choices.map((choice) => ({
          ...choice,
          assetId: choice.asset?.id ?? null,
        })),
      },
    };
  }

  if (resource === "exams") {
    return { exam: item };
  }

  const [cover] = await assets(db, { coverAssetId: item.coverAssetId });

  return resource === "lessons"
    ? { lesson: item, cover: cover ?? null }
    : { essay: item, cover: cover ?? null };
}
