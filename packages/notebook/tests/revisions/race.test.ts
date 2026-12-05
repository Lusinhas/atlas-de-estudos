import "fake-indexeddb/auto";
import { expect, test } from "bun:test";
import { EntryConflict } from "../../src";
import { openNotebook, Records, storedRevision } from "../../src/local";

test.each(["edição", "exclusão"])(
  "duas abas disputam a %s da mesma origem",
  async (action) => {
    const name = crypto.randomUUID();
    const [left, right] = await Promise.all([openNotebook(name), openNotebook(name)]);
    const first = new Records(left);
    const second = new Records(right);
    const entry = {
      collection: "essay",
      recordId: "tema",
      value: "Origem",
    } as const;
    const device = "mesmo-aparelho";
    const remove = action === "exclusão";

    try {
      await first.edit(entry, device, false);
      const [a, b] = await Promise.all([
        storedRevision(left, ["essay", "tema"]),
        storedRevision(right, ["essay", "tema"]),
      ]);
      expect(a).toEqual(b);

      const outcomes = await Promise.allSettled([
        first.edit({ ...entry, value: "A" }, device, remove, a.token),
        second.edit({ ...entry, value: "B" }, device, false, b.token),
      ]);
      const latest = await storedRevision(right, ["essay", "tema"]);
      const refusal = outcomes.find((result) => result.status === "rejected");
      const accepted = outcomes.findIndex((result) => result.status === "fulfilled");

      expect(outcomes.filter((result) => result.status === "fulfilled")).toHaveLength(
        1,
      );
      expect(refusal?.reason).toBeInstanceOf(EntryConflict);
      expect(refusal?.reason.current).toEqual(latest);
      expect(latest.entry?.value).toBe([remove ? undefined : "A", "B"][accepted]);
      expect(latest.token).not.toBe(a.token);
    } finally {
      left.close();
      right.close();
    }
  },
);

test("a gravação devolve sua revisão mesmo que outra aba atualize o registro", async () => {
  const name = crypto.randomUUID();
  const [left, right] = await Promise.all([openNotebook(name), openNotebook(name)]);
  const first = new Records(left);
  const second = new Records(right);
  const draft = { collection: "essay", recordId: "oficina" } as const;
  const key = [draft.collection, draft.recordId] as const;
  const device = "mesmo-aparelho";

  try {
    const saved = first.edit({ ...draft, value: "Versão A" }, device, false);
    const other = await second.edit({ ...draft, value: "Versão B" }, device, false);
    const commit = await saved;

    expect(commit.entry?.value).toBe("Versão A");
    expect(commit.token).not.toBe(other.token);
    await expect(
      first.edit(
        { ...draft, value: "Mais mudanças em A" },
        device,
        false,
        commit.token,
      ),
    ).rejects.toBeInstanceOf(EntryConflict);
    expect(await storedRevision(right, [...key])).toEqual(other);
  } finally {
    left.close();
    right.close();
  }
});
