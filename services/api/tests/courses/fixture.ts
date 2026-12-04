import type { LessonKind } from "@atlas/core";

const date = "2024-01-01T00:00:00.000Z";

export class CourseFixture {
  readonly course = crypto.randomUUID();
  readonly module = crypto.randomUUID();
  readonly track = crypto.randomUUID();

  constructor(
    readonly db: D1Database,
    readonly slug: string,
  ) {}

  async open() {
    await this.db.batch([
      this.db
        .prepare(`INSERT INTO courses(id,slug,title,area,created_at)
        VALUES(?,?,?,'linguagens',?)`)
        .bind(this.course, this.slug, this.slug, date),
      this.db
        .prepare(`INSERT INTO modules(id,course_id,slug,title,created_at)
        VALUES(?,?,'inicio','Início',?)`)
        .bind(this.module, this.course, date),
    ]);
  }

  async lesson(
    slug: string,
    options: { key?: string; kind?: LessonKind; draft?: boolean } = {},
  ) {
    const id = crypto.randomUUID();
    const content = '[{"type":"paragraph","text":"Órbita","role":"body"}]';

    await this.db
      .prepare(`INSERT INTO lessons(id,module_id,slug,title,content,search_text,
      kind,source_key,published_at,created_at) VALUES(?,?,?,?,?,'órbita',?,?,?,?)`)
      .bind(
        id,
        this.module,
        slug,
        slug,
        content,
        options.kind ?? "base",
        options.key ?? null,
        options.draft ? null : date,
        date,
      )
      .run();

    return id;
  }

  async link(id: string) {
    await this.db
      .prepare("INSERT INTO course_lessons(course_id,lesson_id) VALUES(?,?)")
      .bind(this.course, id)
      .run();
  }

  async training() {
    await this.db
      .prepare(`INSERT INTO training_tracks(id,slug,title,created_at)
      VALUES(?,?,?,?)`)
      .bind(this.track, this.slug, this.slug, date)
      .run();
  }

  async stage(slug: string, position: number) {
    const id = crypto.randomUUID();

    await this.db
      .prepare(`INSERT INTO training_stages(id,track_id,slug,title,position,created_at)
      VALUES(?,?,?,?,?,?)`)
      .bind(id, this.track, slug, slug, position, date)
      .run();

    return id;
  }

  async activity(stage: string, lesson: string, note: string | null = null) {
    const id = crypto.randomUUID();

    await this.db
      .prepare(`INSERT INTO training_items(id,stage_id,kind,lesson_id,note,created_at)
      VALUES(?,?,'lesson',?,?,?)`)
      .bind(id, stage, lesson, note, date)
      .run();

    return id;
  }
}
