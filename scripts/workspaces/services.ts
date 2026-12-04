import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function inspectServices(failures: string[]) {
  for (const entry of readdirSync("services", { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "node_modules") {
      failures.push(`services/${entry.name} belongs inside its service package`);
    }
  }

  for (const name of ["api", "web"]) {
    const root = join("services", name);
    const manifest = join(root, "package.json");

    if (!existsSync(manifest) || !existsSync(join(root, "bun.lock"))) {
      failures.push(`${root} requires a package manifest and lockfile`);
      continue;
    }

    const { name: packageName } = JSON.parse(readFileSync(manifest, "utf8"));

    if (packageName !== `@atlas/${name}`) {
      failures.push(`${root} must be named @atlas/${name}`);
    }
  }
}
