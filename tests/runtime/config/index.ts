import { cpSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { origin } from "../../index";

export function configuration(directory: string, server: string, serve: boolean) {
  cpSync(server, join(directory, "server"), { recursive: true });
  const config = JSON.parse(readFileSync(join(server, "wrangler.json"), "utf8"));
  const modules = readdirSync(server, { recursive: true, encoding: "utf8" })
    .filter((name) => /\.m?js$/.test(name) && name !== config.main)
    .sort();
  const declarations = [config.main, ...modules].map(moduleEntry);
  const database = readFileSync(join(import.meta.dir, "database.capnp"), "utf8");
  const bucket = readFileSync(join(import.meta.dir, "bucket.capnp"), "utf8");
  const address = JSON.stringify(new URL(origin).host);
  const socket = [
    `(name = "http", address = ${address}`,
    'http = (), service = "gateway")',
  ].join(", ");
  const template = readFileSync(join(import.meta.dir, "local.capnp"), "utf8");
  const file = template
    .replaceAll("__DATABASE__", database)
    .replace("__ORIGIN__", JSON.stringify(origin))
    .replaceAll("__BUCKET__", bucket)
    .replace("__MODULES__", declarations.join(",\n"));
  writeFileSync(join(directory, "test.capnp"), file.replace("__SOCKET__", ""));

  if (serve) {
    writeFileSync(join(directory, "serve.capnp"), file.replace("__SOCKET__", socket));
  }
}

function moduleEntry(name: string) {
  const target = JSON.stringify("server/" + name);

  return "(name = " + JSON.stringify(name) + ", esModule = embed " + target + ")";
}
