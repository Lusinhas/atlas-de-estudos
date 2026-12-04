import { collection, fields } from "./fields";

export const choiceColumns = "id letter @content asset_id position".split(" ");
export const solutionColumns = `id title @steps why @parts source_provider source_url
  source_page author kind created_at`.split(/\s+/);

const choices = fields("ch", choiceColumns).join(",");
const solution = fields("s", solutionColumns).join(",");

export const question = collection(
  "questions",
  `id source_key exam_id number code subject_id topic_id kind difficulty @statement
   @context statement_text answer source_url page @metadata has_solution created_at`,
  [
    `'choices',json((SELECT json_group_array(json_object(${choices})
      ORDER BY ch.position,ch.id) FROM question_choices ch WHERE ch.question_id=x.id))`,
    `'solution',json((SELECT json_object(${solution}) FROM question_solutions s
      WHERE s.question_id=x.id))`,
  ],
);
