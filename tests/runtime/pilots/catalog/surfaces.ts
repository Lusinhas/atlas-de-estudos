import type { Database } from "../../editor";

export const interest = "matematica--exponenciais-juros-e-meia-vida";
export const circuit = "fisica--corrente-circuitos-e-consumo-de-energia";

export async function examples(db: Database) {
  const id = crypto.randomUUID();
  const physics = crypto.randomUUID();
  const lesson = db.prepare(`INSERT INTO lessons
    (id,module_id,source_key,slug,title,content,published_at,created_at)
    SELECT ?,m.id,?,?,?,'[]','2025-01-01','2025-01-01'
    FROM modules m JOIN courses c ON c.id=m.course_id WHERE c.slug=?`);

  await db.batch([
    db
      .prepare(`INSERT INTO courses(id,slug,title,area,created_at)
      VALUES (?,'fisica','Física integrada','natureza','2025-01-01')`)
      .bind(id),
    db
      .prepare(`INSERT INTO modules(id,course_id,slug,title,created_at)
      VALUES (?,?,'circuitos','Circuitos de teste','2025-01-01')`)
      .bind(physics, id),
    lesson.bind(crypto.randomUUID(), circuit, circuit, "Circuito da escola", "fisica"),
    lesson.bind(
      crypto.randomUUID(),
      interest,
      interest,
      "Juros da escola",
      "matematica",
    ),
  ]);
}
