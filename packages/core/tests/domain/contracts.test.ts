import { expect, test } from "bun:test";
import {
  adminAuditListDtoSchema,
  catalogDtoSchema,
  lessonConceptDtoSchema,
  questionDetailDtoSchema,
  questionListDtoSchema,
  syncPullResponseDtoSchema,
  vaultStatusDtoSchema,
} from "../../src";
import { record, vaultId } from "../vault/vector";

test("a auditoria preserva rótulos de exibição e aceita registros anteriores", () => {
  const entry = {
    id: "252508f1-6354-45b6-a201-f508ce93e19a",
    adminId: null,
    createdAt: "2026-01-01T12:40:00Z",
    resourceId: null,
    resourceType: "session",
    action: "login",
    metadata: {},
  };
  const items = [entry, { ...entry, actionLabel: "Acesso", resourceLabel: "Sessão" }];
  const page = { items, page: 1, pageSize: 24, total: 2 };

  expect(adminAuditListDtoSchema.parse(page)).toEqual(page);
});

test("o conceito da aula aceita documentos anteriores e seções completas", () => {
  const concept = { title: "Órbitas", definition: "Trajetórias", outline: "Gravidade" };
  const sections = [{ title: "Um período", text: "Compare as duas trajetórias." }];

  expect(lessonConceptDtoSchema.parse(concept)).toEqual(concept);
  expect(lessonConceptDtoSchema.parse({ ...concept, sections }).sections).toEqual(
    sections,
  );
});

test("um cursor e um registro de sincronização fazem ida e volta pelo DTO", () => {
  const result = {
    vaultId,
    hasMore: true,
    nextCursor: "cursor2",
    records: [{ ...record, serverUpdatedAt: "2024-04-09T20:10:01.000Z" }],
  };

  expect(syncPullResponseDtoSchema.parse(result)).toEqual(result);
});

test("o primeiro acesso pode não ter sincronizações nem exclusões", () => {
  const now = "2026-01-01T12:40:00Z";
  const status = {
    vaultId,
    createdAt: now,
    lastSeenAt: now,
    deletedAt: null,
    lastSyncAt: null,
    devices: [],
  };

  expect(vaultStatusDtoSchema.parse(status)).toEqual(status);
});

test("um acervo vazio usa as chaves persistidas das contagens e facetas", () => {
  const totals = {
    institutions: 0,
    questions: 0,
    exams: 0,
    essays: 0,
    lessons: 0,
    trainingTracks: 0,
  };
  const empty = { years: [], subjects: [], institutions: [], areas: [] };

  expect(catalogDtoSchema.parse({ ...empty, totals }).totals).toEqual(totals);
  const facets = { ...empty, kinds: [], difficulties: [], phases: [] };
  const list = { items: [], total: 0, page: 1, pageSize: 24, facets };
  expect(questionListDtoSchema.parse(list)).toEqual(list);
});

test("a navegação de questões aceita respostas anteriores e o fim da prova", () => {
  const navigation = questionDetailDtoSchema.pick({ nextQuestionId: true });
  const nextQuestionId = "252508f1-6354-45b6-a201-f508ce93e19a";

  expect(navigation.parse({ nextQuestionId })).toEqual({ nextQuestionId });
  expect(navigation.parse({ nextQuestionId: null })).toEqual({ nextQuestionId: null });
  expect(navigation.parse({})).toEqual({});
  expect(navigation.safeParse({ nextQuestionId: "invalido" }).success).toBe(false);
});
