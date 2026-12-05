import { expect, spyOn, test } from "bun:test";
import { type EncryptedRecord, encryptSyncRecord } from "@atlas/core";
import { openReview, recordReview, reviewsFor, scheduleReview } from "../../../src";
import * as storage from "../../../src/app/client/local/storage";
import { attach, localDevice, openNotebook, storedVault } from "../../../src/local";
import { parseSchedule } from "../../../src/study/review/agenda";
import { receive, type Session, unlock } from "../../../src/sync";
import { first, fixture, intercept, stamp } from "../../support";
import { day, studyScope } from "../support";

const scope = studyScope();

test("mantém tentativas de etapas distintas após sincronizar dois aparelhos", async () => {
  const clock = scope.clock();
  const left = await fixture();
  const rightDb = await openNotebook(crypto.randomUUID());
  const member = await storedVault(left.db);

  if (!member) {
    throw new Error("Cofre não inicializado.");
  }

  await attach(rightDb, await localDevice(rightDb), member.vaultId, member.phrase);
  const right = await unlock(rightDb);
  const connection = spyOn(storage, "database").mockResolvedValue(left.db);
  const sourceId = crypto.randomUUID();
  const key = `review:fracoes:${sourceId}`;
  const ids = [sourceId, crypto.randomUUID(), crypto.randomUUID()];
  let page: EncryptedRecord[] = [];

  intercept((request) =>
    new URL(request.url).pathname === "/api/reviews"
      ? { items: [{ skill: "fracoes", questions: ids.map((id) => ({ id })) }] }
      : {
          vaultId: member.vaultId,
          records: page,
          hasMore: false,
          nextCursor: null,
        },
  );

  try {
    await scheduleReview("fracoes", sourceId);
    page = await outgoing(left);
    await receive(right);

    clock(2 * day);
    const earlier = first(await openReview());
    await recordReview(earlier, "A", false);
    await recordReview(earlier, "A", false);

    connection.mockResolvedValue(right.db);
    clock(7 * day);
    const later = first(await openReview());
    await recordReview(later, "B", true);

    page = await outgoing(left);
    expect(
      page.filter((row) => row.recordId.startsWith("review-attempt:")),
    ).toHaveLength(1);
    await receive(right);
    page = await outgoing(right);
    await receive(left);
    await receive(left);

    const legacy = parseSchedule(
      (await left.db.get("records", ["setting", key]))?.value,
    );
    expect(legacy?.stages.map((stage) => stage.attempt?.choice)).toEqual([
      undefined,
      "B",
      undefined,
    ]);

    for (const { records } of [left, right]) {
      const plans = reviewsFor((await records.list()).filter((row) => !row.deletedAt));
      const stages = first(plans).stages;

      expect(stages.map((stage) => stage.attempt?.choice)).toEqual([
        "A",
        "B",
        undefined,
      ]);
    }

    await right.records.edit(
      { collection: "setting", recordId: key, value: null },
      right.device.id,
      true,
    );
    page = await outgoing(right);
    await receive(left);
    const remaining = (await left.records.list()).filter((row) => !row.deletedAt);

    expect(
      remaining.filter((row) => row.recordId.startsWith("review-attempt:")),
    ).toHaveLength(2);
    expect(reviewsFor(remaining)).toBeEmpty();
  } finally {
    connection.mockRestore();
    left.db.close();
    right.db.close();
  }
});

async function outgoing(session: Session) {
  const pending = await session.records.pending();
  const encrypted = await Promise.all(
    pending.map(async (row) => ({
      ...(await encryptSyncRecord({ ...session.credentials, ...row })),
      serverUpdatedAt: stamp,
    })),
  );

  await session.records.acknowledge(pending);

  return encrypted;
}
