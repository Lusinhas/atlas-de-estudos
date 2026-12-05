import assert from "node:assert/strict";
import { test } from "node:test";

import { rustImports } from "../../scripts/imports/index.ts";

const dependencies = ["serde", "serde-json", "worker", "futures-util", "tool_alias"];

test("counts repeats by symbol, across functions, signatures, attributes and derives", () => {
  const source = [
    "use serde_json::Value;",
    "#[worker::send]",
    "fn parse() {",
    "    let _ = serde_json::from_str::<Value>(text);",
    "    let _ = std::mem::take(&mut item);",
    "    let _ = std::mem::replace(&mut item, next);",
    "    worker::HttpResponse::try_from(response);",
    "}",
    "#[worker::send]",
    "fn again() -> worker::HttpResponse {",
    "    let _ = ::serde_json::from_str::<Value>(other);",
    "    worker::HttpResponse::new()",
    "}",
    "#[derive(serde::Deserialize)]",
    "struct Example(std::collections::HashMap<i32, i32>);",
    "#[derive(serde::Deserialize)]",
    "struct Other;",
  ].join("\n");

  assert.deepEqual(
    rustImports(source, dependencies).map(({ line }) => line),
    [2, 4, 7, 9, 10, 11, 12, 14, 16],
  );
});

test("allows unique paths, module preludes, literals and internal paths", () => {
  const source = [
    "#![cfg_attr(test, allow(dead_code))]",
    "#[cfg(test)]",
    "pub(crate) use serde_json::{self, Value};",
    "mod module {",
    "    use std::vec::Vec;",
    "    use serde::Deserialize;",
    "    #[derive(Deserialize)]",
    "    struct Local;",
    "}",
    "pub(in crate::module) fn valid<'a>() -> impl Sized + use<'a> {",
    "    let _ = Value::from(1);",
    "    let _ = crate::serde::get();",
    "    let _ = super::worker::get();",
    "    let _ = unsafe { r#use() };",
    "    let _ = r#futures_util::future::Ready::<i32>;",
    "    let _ = tool_alias::run();",
    '    let _ = r##"tool_alias::run(); use std;"##;',
    '    let _ = "tool_alias::run";',
    "    /* use std; /* tool_alias::run */ */",
    "    // tool_alias::run();",
    "    tokens!(use);",
    "}",
    "macro_rules! make {",
    "    (std::fs, $worker:ident) => { $crate::core::foo($worker::value) };",
    "}",
  ].join("\n");

  assert.deepEqual(rustImports(source, dependencies), []);
});

test("checks macro bodies, local groups and repeats, and late module imports", () => {
  const source = [
    "const ITEM: i32 = 1;",
    "use serde_json::Value;",
    "macro_rules! make {",
    "    (serde_json::json!({})) => {{",
    "        serde_json::json!({});",
    "    }};",
    "}",
    "fn value() {",
    "    let _ = serde_json::json!({});",
    "    use worker::{Request, Response};",
    "    use axum::response::IntoResponse;",
    "    use std::any::Any;",
    "    let _ = std::any::Any::type_id(&item);",
    "}",
  ].join("\n");

  assert.deepEqual(
    rustImports(source, dependencies).map(({ line }) => line),
    [2, 5, 9, 10, 12, 13],
  );
});
