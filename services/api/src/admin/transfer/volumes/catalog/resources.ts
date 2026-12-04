import { collection } from "./fields";
import { question } from "./questions";

export const resources = {
  institutions: collection("institutions", "id slug name short_name created_at"),
  subjects: collection("subjects", "id slug name area parent_id position created_at"),
  assets: collection(
    "assets",
    "id key source_path mime width height bytes alt caption credit blurhash created_at",
    ["'path','assets/'||x.id"],
  ),
  exams: collection(
    "exams",
    `id source_key institution_id year phase booklet kind title source_url answer_url
     question_count @metadata created_at`,
  ),
  lessons: collection(
    "lessons",
    `id source_key module_id slug title subtitle @content search_text cover_asset_id
     reading_minutes published_at position created_at kind`,
  ),
  essays: collection(
    "essay_prompts",
    `id source_key slug institution_id year title theme @context source_url @metadata
      cover_asset_id created_at`,
  ),
  questions: question,
};
