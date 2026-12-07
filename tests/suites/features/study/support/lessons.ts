import type { fixture } from "~/platform/hosting";

type Site = Awaited<ReturnType<typeof fixture>>;

export const reading = "/aulas/matematica/unidades";
export const following = "/aulas/matematica/medir";
export const elsewhere = "/aulas/fisica/cinematica";

export async function publishFollowingLesson(site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db.batch([
    db.prepare(`
      INSERT INTO lessons (
          id, module_id, slug, title, content, published_at, created_at
      )
      VALUES (
          'medir', 'unidade', 'medir', 'Medir um trajeto',
          '[{"type":"paragraph","text":"Meça o trajeto no mapa."}]',
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `),
    db.prepare(`
      INSERT INTO course_lessons (course_id, lesson_id, position)
      VALUES ('curso', 'medir', 2)
    `),
    db.prepare(`
      INSERT INTO training_items (id, stage_id, kind, lesson_id, position, created_at)
      VALUES ('seguinte', 'medicao', 'lesson', 'medir', 2, CURRENT_TIMESTAMP)
    `),
  ]);
}

export async function publishOtherCourse(site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db.batch([
    db.prepare(`
      INSERT INTO areas (id, slug, name, position, created_at)
      VALUES ('natureza', 'natureza', 'Ciências da Natureza', 4, CURRENT_TIMESTAMP)
    `),
    db.prepare(`
      INSERT INTO courses (id, slug, title, area, description, created_at)
      VALUES (
          'fisica', 'fisica', 'Física', 'natureza', 'Movimento e energia.',
          CURRENT_TIMESTAMP
      )
    `),
    db.prepare(`
      INSERT INTO modules (id, course_id, slug, title, created_at)
      VALUES ('movimento', 'fisica', 'movimento', 'Movimento', CURRENT_TIMESTAMP)
    `),
    db.prepare(`
      INSERT INTO lessons (
          id, module_id, slug, title, content, published_at, created_at
      )
      VALUES (
          'cinematica', 'movimento', 'cinematica', 'Cinemática',
          '[{"type":"paragraph","text":"Calcule a velocidade média."}]',
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `),
    db.prepare(`
      INSERT INTO course_lessons (course_id, lesson_id, position)
      VALUES ('fisica', 'cinematica', 1)
    `),
  ]);
}
