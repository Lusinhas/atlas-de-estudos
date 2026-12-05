import { cp, mkdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";

import { cargo, run } from "./cargo";
import { npm } from "./npm";
import { report } from "./text";

const target = resolve(import.meta.dir, "../../services/backend");
const output = join(target, "build/notices");

const [rust, javascript, sysroot] = await Promise.all([
  cargo(target),
  npm(target),
  run(target, ["rustc", "--print", "sysroot"]),
]);
const components = [...rust, ...javascript].sort(
  (a, b) =>
    a.name.localeCompare(b.name, "en") || a.version.localeCompare(b.version, "en"),
);
const notices = await report(components);
const standard = join(sysroot, "share/doc/rust");
const copyright = "COPYRIGHT-library.html";

if (!(await Bun.file(join(standard, copyright)).exists())) {
  throw new Error("Instale rust-docs na toolchain do backend para gerar os avisos.");
}

await rm(output, { recursive: true, force: true });
await mkdir(join(output, "rust"), { recursive: true });
await Bun.write(join(output, "THIRD_PARTY_NOTICES.txt"), notices);
await cp(resolve(target, "../../LICENSE"), join(output, "LICENSE-ATLAS"));
await cp(join(standard, copyright), join(output, "rust", copyright));
await cp(join(standard, "licenses"), join(output, "rust/licenses"), {
  recursive: true,
});
