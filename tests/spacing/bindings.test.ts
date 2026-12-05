import assert from "node:assert/strict";
import { test } from "node:test";

import { rustImports } from "../../scripts/imports/index.ts";

test("moves a local import when its function or type alias is used twice", () => {
  const source = [
    "fn repeated() {",
    "    use std::mem::take;",
    "    take(&mut a);",
    "    take(&mut b);",
    "    use worker::HttpResponse as Reply;",
    "    Reply::new();",
    "    Reply::try_from(value);",
    "}",
    "fn single() {",
    "    use std::mem::replace;",
    "    replace(&mut a, b);",
    "    b.replace(value);",
    "    crate::replace(&mut a, b);",
    "    use worker::Request as Input;",
    "    if ready { Input::new(); }",
    "}",
  ].join("\n");

  assert.deepEqual(
    rustImports(source, ["worker"]).map(({ line }) => line),
    [2, 5],
  );

  const isolated = source
    .slice(source.indexOf("fn single()"))
    .replace("worker::Request", "worker::HttpResponse");
  assert.deepEqual(rustImports(isolated, ["worker"]), []);
});
