import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { scriptSpacing } from "../../scripts/spacing/typescript/index.ts";

test("TypeScript imports, overloads, decorated methods and literals", async () => {
  const source = [
    'import path from "node:path";',
    "// attached to the constant",
    "const template = `literal",
    'import x from "fake";',
    "const y = 1;",
    "`;",
    "function resolve(value: string): string;",
    "function resolve(value: string) { return value; }",
    "function other() {}",
    "",
    "class Example {",
    "  first() {}",
    "  @decorate",
    "",
    "  second() { return <span>{template}</span>; }",
    "}",
    "",
  ].join("\r\n");
  const expected = source
    .replace('";\r\n// attached', '";\r\n\r\n// attached')
    .replace("}\r\nfunction other", "}\r\n\r\nfunction other")
    .replace("{}\r\n  @decorate", "{}\r\n\r\n  @decorate")
    .replace("@decorate\r\n\r\n", "@decorate\r\n");
  const folder = mkdtempSync(join(tmpdir(), "atlas-spacing-"));
  const file = join(folder, "literal.tsx");

  try {
    writeFileSync(file, source);
    const edited = (await scriptSpacing([file])).get(file)?.apply();

    assert.equal(edited, expected);
    writeFileSync(file, expected);
    assert.deepEqual((await scriptSpacing([file])).get(file)?.lines(), []);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
