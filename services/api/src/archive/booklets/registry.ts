import registry from "../../../resources/partitions.json";
import { rows } from "../../runtime";

const origin = new Map(
  registry.flatMap((record) =>
    [record.archive, record.supplement].map((key) => [key, record] as const),
  ),
);

const printed = "coalesce(entry.value->>'$.count',90)";
const slots = "json_each(entry.value,'$.supplementNumbers')";

export interface Joined {
  archive: string;
  supplement: string;
  count: number;
  totalOriginal: number;
}

export function verifiedSource(key: unknown) {
  return typeof key === "string" && origin.has(key);
}

export async function booklets(db: D1Database, source?: string) {
  const target = source && origin.get(source);
  const records = source ? (target ? [target] : []) : registry;

  if (!records.length) {
    return [];
  }

  return rows<Joined>(
    db,
    `
    SELECT a.id AS archive,b.id AS supplement,${printed} AS totalOriginal,
      (SELECT count(*) FROM student_questions present
       WHERE present.exam_id IN (a.id,b.id)) AS count
    FROM json_each(?) entry
    CROSS JOIN exams a ON a.source_key=entry.value->>'$.archive'
    CROSS JOIN exams b ON b.source_key=entry.value->>'$.supplement'
    JOIN institutions i ON i.id=a.institution_id AND b.institution_id=i.id
    CROSS JOIN questions q ON q.exam_id IN (a.id,b.id)
    WHERE i.slug=coalesce(entry.value->>'$.board','fuvest')
      AND a.year=entry.value->>'$.year' AND b.year=a.year
      AND a.phase='1ª fase' AND b.phase=a.phase AND a.kind='vestibular' AND b.kind=a.kind
      AND a.booklet=coalesce(entry.value->>'$.archiveBooklet',
        'caderno '||(entry.value->>'$.version'))
      AND b.booklet=coalesce(entry.value->>'$.supplementBooklet',entry.value->>'$.version')
      AND a.source_url=entry.value->>'$.document'
      AND b.source_url=entry.value->>'$.alternate'
      AND a.answer_url=entry.value->>'$.answer'
      AND b.answer_url=coalesce(entry.value->>'$.alternateAnswer',a.answer_url)
    GROUP BY a.id,b.id
    HAVING count(DISTINCT q.number)=count(*) AND min(typeof(q.number)='integer')=1
      AND min(q.number)>=1 AND max(q.number)<=${printed} AND count(DISTINCT q.exam_id)=2
      AND min(q.kind='objetiva')=1
      AND CASE WHEN json_type(entry.value,'$.supplementNumbers')='array' THEN
        min((q.exam_id=b.id)=(q.number IN (SELECT value FROM ${slots})))=1
      ELSE count(*)=${printed} END
  `,
    JSON.stringify(records),
  );
}
