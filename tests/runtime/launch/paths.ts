import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dir, "../../..");
const web = join(root, "services/web");

export const database = join(root, "packages/database");
export const server = join(web, "build/server");
export const client = join(web, "build/client");
export const apiWorker = join(root, "services/api/dist/worker.js");

export const workerd = createRequire(join(database, "package.json")).resolve(
  "workerd/bin/workerd",
);
