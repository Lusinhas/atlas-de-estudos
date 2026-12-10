import { expect, test } from "bun:test";

import { fixture } from "~/platform/hosting";
import { json, Session } from "./session";

interface Receipt {
  ok: boolean;
  imported: Record<string, number>;
  createdAreas: string[];
  createdCourses: { id: string; title: string }[];
  createdModules: string[];
  draftLessons: number;
}

const revision = "aulas-sem-etapa";

const published = "2026-12-09T20:32:57Z";

const order = {
  courseSlug: "biologia",
  lessons: ["biologia--osmose", "biologia--celula", "biologia--membrana"],
};

const placed = `
  SELECT l.slug, m.slug AS stage, c.slug AS course, l.published_at AS published
  FROM lessons l
  JOIN modules m ON m.id = l.module_id
  JOIN courses c ON c.id = m.course_id
  ORDER BY l.slug
`;

test("cria as aulas que o site não tem nas disciplinas da ordem de estudo", async () => {
  const site = await fixture(0, false);

  try {
    const session = await new Session(site.origin).login(site.password);
    const db = await site.host.getD1Database("DB", "atlas-backend");

    await upload(session, 1, "course_study_orders", [order]);

    const receipt = await upload(session, 2, "lessons", [
      lesson("osmose", "biologia--osmose"),
      lesson("celula", "biologia--celula"),
      lesson("avulsa", "ampliacao--avulsa"),
      {
        ...lesson("ondas", "fisica--ondas"),
        moduleId: "etapa-de-ondas",
        publishedAt: published,
      },
    ]);

    const { createdModules, createdCourses } = receipt;
    const { results } = await db.prepare(placed).all<ReturnType<typeof row>>();

    expect(receipt).toMatchObject({
      ok: true,
      imported: { lessons: 4 },
      createdAreas: ["importadas"],
      draftLessons: 3,
    });
    expect(createdModules).toHaveLength(3);
    expect(createdModules).toContain("etapa-de-ondas");
    expect(createdCourses.map(({ title }) => title)).toEqual([
      "biologia",
      "Aulas importadas",
    ]);
    expect(results.slice(0, 3)).toEqual([
      row("ampliacao--avulsa", "aulas-importadas", "aulas-importadas", null),
      row("biologia--celula", "aulas-importadas", "biologia", null),
      row("biologia--osmose", "aulas-importadas", "biologia", null),
    ]);
    expect(results[3]).toMatchObject({
      slug: "fisica--ondas",
      course: "aulas-importadas",
      published,
    });
    expect(results[3].stage).toStartWith("etapa-");
    await expectReviewable(session, receipt);

    const later = await upload(session, 3, "lessons", [
      lesson("membrana", "biologia--membrana"),
    ]);

    expect(later).toMatchObject({
      createdAreas: [],
      createdCourses: [],
      createdModules: [],
      draftLessons: 1,
    });
  } finally {
    await site.close();
  }
}, 60_000);

async function expectReviewable(session: Session, receipt: Receipt) {
  const [course] = receipt.createdCourses;
  const paths = [
    "/api/admin/areas/importadas",
    `/api/admin/courses/${course.id}`,
    "/api/admin/lessons/osmose",
  ];

  for (const path of paths) {
    expect((await session.request(path)).status, path).toBe(200);
  }

  const draft = await json<{ publishedAt: unknown }>(
    await session.request("/api/admin/lessons/osmose"),
  );

  const stood = await session.request("/api/lessons/aulas-importadas/ondas");

  expect(draft.publishedAt).toBeNull();
  expect(stood.status).toBe(200);
}

async function upload(
  session: Session,
  number: number,
  section: string,
  rows: unknown[],
) {
  const content = `content/${section}.json`;
  const manifest = {
    format: "atlas-package",
    version: 1,
    files: { [section]: content },
    volume: { revision, number, section },
  };
  const archive = new Bun.Archive(
    {
      "manifest.json": JSON.stringify(manifest),
      [content]: JSON.stringify(rows),
    },
    { compress: "gzip" },
  );
  const filename = `atlas-${String(number).padStart(5, "0")}-${section}.tar.gz`;
  const response = await session.upload(filename, new Blob([await archive.bytes()]));

  return json<Receipt>(response);
}

function lesson(id: string, slug: string) {
  return {
    id,
    slug,
    title: `Aula ${id}`,
    subtitle: "Aula criada pela importação",
    content: [{ type: "paragraph", text: "Texto da aula." }],
    searchText: "Texto da aula.",
    createdAt: "2026-12-01T01:11:06.357Z",
  };
}

function row(slug: string, stage: string, course: string, published: string | null) {
  return { slug, stage, course, published };
}
