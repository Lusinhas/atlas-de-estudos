import { expect, test } from "bun:test";
import {
  lessonKindFromSlug,
  lessonPublicSlug,
  lessonSlugCandidates,
  normalizeLessonKind,
  noteSchema,
  questionFilterSchema,
  syncPullSchema,
} from "../../src";
import { vaultId } from "../vault/vector";

test("as rotas públicas recuperam o slug de aulas com prefixo antigo", () => {
  const stored = "estrategias--fisica--leis-do-movimento";
  const slug = lessonPublicSlug(stored, "fisica");

  expect(slug).toBe("leis-do-movimento");
  expect(lessonSlugCandidates("fisica", slug)).toContain(stored);
  expect(lessonKindFromSlug(" RÁPIDA ")).toBeNull();
  expect(lessonKindFromSlug(" RAPIDA ")).toBe("sub");
  expect(normalizeLessonKind("__proto__")).toBe("base");
});

test("os filtros limitam o tamanho de cada página e preservam os padrões", () => {
  expect(questionFilterSchema.parse({ q: "  energia  " })).toEqual({
    q: "energia",
    page: 1,
    pageSize: 24,
    sort: "recentes",
  });

  expect(questionFilterSchema.safeParse({ pageSize: 101 }).success).toBe(false);
  expect(syncPullSchema.parse({ vaultId, limit: "20" }).limit).toBe(20);
});

test("as anotações exigem um identificador e limitam o texto persistido", () => {
  const questionId = "9bfab415-0071-4ee8-8cfc-0a14a9dcce99";

  expect(noteSchema.parse({ questionId, body: "Rever amanhã" }).review).toBe(false);
  expect(noteSchema.safeParse({ questionId, body: "a".repeat(20_001) }).success).toBe(
    false,
  );
});
