import type { Database } from "../../editor";
import { links } from "./questions";

export const lessonKey = "matematica--porcentagens-pontos-percentuais-e-bases-moveis";
const correct = [
  {
    prompt: "Qual é metade de 60?",
    choices: ["15", "30"],
    answer: "B",
    explanation: "60 ÷ 2 = 30.",
  },
  {
    prompt: "Quanto vale 25% de 80?",
    choices: ["20", "40"],
    answer: "A",
    explanation: "80 ÷ 4 = 20.",
  },
];

export async function seedLesson(db: Database) {
  const course = crypto.randomUUID();
  const module = crypto.randomUUID();
  const id = crypto.randomUUID();
  const document = {
    coursePosition: 1,
    courseTotal: 1,
    guided: null,
    unit: null,
    concept: null,
    examples: [],
    assessment: [{ sourceKey: links[0] }, ...correct],
  };
  await db.batch([
    db
      .prepare(`INSERT INTO courses(id,slug,title,area,created_at)
      VALUES (?,'matematica','Matemática integrada','matematica','2025-01-01')`)
      .bind(course),
    db
      .prepare(`INSERT INTO modules(id,course_id,slug,title,created_at)
      VALUES (?,?,'dados','Leitura de dados','2025-01-01')`)
      .bind(module, course),
    db
      .prepare(`INSERT INTO lessons
      (id,module_id,source_key,slug,title,content,published_at,created_at)
      VALUES (?,?,?,?,'Porcentagem nos mapas','[]','2025-01-01','2025-01-01')`)
      .bind(id, module, lessonKey, lessonKey),
    db
      .prepare("INSERT INTO lesson_studies(source_key,document) VALUES(?,?)")
      .bind(lessonKey, JSON.stringify(document)),
  ]);

  return id;
}
