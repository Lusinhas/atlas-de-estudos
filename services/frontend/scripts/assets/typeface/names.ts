const replacements = new Map([
  [1, "Atlas Incisa"],
  [3, "1.001;Atlas;AtlasIncisa"],
  [4, "Atlas Incisa"],
  [6, "AtlasIncisa"],
  [16, "Atlas Incisa"],
  [17, "Regular"],
]);

export function familyNames(original: Buffer) {
  const table = Buffer.from(original);
  const count = table.readUInt16BE(2);
  const storage = table.readUInt16BE(4);
  const suffixes: Buffer[] = [];
  let offset = table.length - storage;

  for (let entry = 0; entry < count; entry++) {
    const record = 6 + entry * 12;
    const updated = replacements.get(table.readUInt16BE(record + 6));

    if (updated) {
      const bytes = Buffer.from(updated, "utf16le").swap16();
      table.writeUInt16BE(bytes.length, record + 8);
      table.writeUInt16BE(offset, record + 10);
      suffixes.push(bytes);
      offset += bytes.length;
    }
  }

  return Buffer.concat([table, ...suffixes]);
}
