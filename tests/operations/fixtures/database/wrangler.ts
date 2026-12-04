#!/usr/bin/env bun
import { Database } from "bun:sqlite";

const [resource, action, binding, ...args] = process.argv.slice(2);
const sql = args.at(-1);
const path = process.env.ATLAS_TEST_DATABASE;

if (
  resource !== "d1" ||
  action !== "execute" ||
  binding !== "DB" ||
  !args.includes("--local") ||
  !args.includes("--json") ||
  args.at(-2) !== "--command" ||
  !sql?.startsWith("SELECT ") ||
  !path
) {
  throw new Error("O verificador de teste aceita apenas consultas locais de leitura.");
}

using db = new Database(path, { readonly: true });
console.log(JSON.stringify([{ success: true, results: db.query(sql).all() }]));
