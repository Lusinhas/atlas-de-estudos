import { expect, test } from "bun:test";
import { inventory, type MediaBinding } from "@atlas/storage/catalog";

const rows = [{ key: "media/a/new" }, { key: "media/b/old" }];

test("lists shared directories and returns the requested sizes", async () => {
  const cursors: (string | undefined)[] = [];
  const bucket: Pick<MediaBinding, "list"> = {
    async list({ prefix, cursor, limit }) {
      expect(prefix).toBe("atlas/media/");
      expect(limit).toBe(1000);
      cursors.push(cursor);

      const keys = cursor
        ? ["atlas/media/b/old"]
        : ["atlas/media/a/new", "atlas/media/other", "other/media/b/old"];

      return {
        objects: keys.map((key) => ({ key, size: 7 })),
        truncated: true,
        cursor: "+a/b=",
      };
    },
  };
  const found = await inventory(bucket, [...rows, ...rows], "atlas/");

  expect(cursors).toEqual([undefined, "+a/b="]);
  expect(found).toEqual(new Map(rows.map(({ key }) => [key, 7])));
});

test("a missing page cursor or repeated token stops the listing", async () => {
  for (const cursor of [undefined, "", "cycle"]) {
    const bucket = { list: async () => ({ objects: [], truncated: true, cursor }) };

    await expect(inventory(bucket, rows)).rejects.toThrow(/cursor/);
  }
});

test("empty and malformed catalogs are resolved before calling R2", async () => {
  const bucket = {
    async list() {
      throw new Error("Unexpected R2 call");
    },
  };

  expect(await inventory(bucket, [])).toEqual(new Map());
  await expect(inventory(bucket, [...rows, { key: "midia/test" }])).rejects.toThrow(
    /Chave incompatível/,
  );
});
