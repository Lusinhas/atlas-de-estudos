import assert from "node:assert/strict";
import { test } from "node:test";

import { rustSpacing } from "../../scripts/spacing/rust/index.ts";

test("Rust use trees, attributes, adjacent functions and impl methods", () => {
  const source = [
    "#![allow(dead_code)]",
    "use std::{fs, io};",
    "use crate::data; // existing import comment",
    "const LIMIT: usize = 8;",
    "",
    "fn first() {}",
    "/// This documentation belongs to second.",
    "#[inline]",
    "",
    "fn second() {}",
    "",
    "impl Value {",
    "    pub fn item(&self) {}",
    "    pub(super) async fn next(&self) {}",
    "}",
    "",
  ].join("\n");
  const expected = source
    .replace("comment\nconst", "comment\n\nconst")
    .replace("{}\n///", "{}\n\n///")
    .replace("#[inline]\n\nfn", "#[inline]\nfn")
    .replace("{}\n    pub(super)", "{}\n\n    pub(super)");
  const edited = rustSpacing(source).apply();

  assert.equal(edited, expected);
  assert.deepEqual(rustSpacing(edited).lines(), []);
});

test("Rust literal and nested comment content stays byte-for-byte intact", () => {
  const source = [
    'const SQL: &str = r##"WITH plan AS (',
    "use fake;",
    "const NO_EDIT: &str = 'a';",
    ')"##;',
    'const STRING: &str = "escape \\" and brace }\nfn fake() {}";',
    "/* outer /* nested */",
    "use fake;",
    "const NO_EDIT: bool = false;",
    "*/",
    "fn take<'a>(value: &'a str) -> &'a str { value }",
    "",
  ].join("\n");

  assert.equal(rustSpacing(source).apply(), source);
});
