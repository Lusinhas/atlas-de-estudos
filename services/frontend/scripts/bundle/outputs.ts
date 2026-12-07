import { rename } from "node:fs/promises";
import { basename } from "node:path";

const ledger = "build/browser.json";

export async function trackModules(outputs: Bun.BuildArtifact[]) {
  const current = new Set(
    outputs
      .filter((output) => output.kind === "chunk" || output.kind === "entry-point")
      .map(({ path }) => basename(path)),
  );
  const file = Bun.file(ledger);
  const previous: unknown = (await file.exists()) ? await file.json() : [];

  if (!Array.isArray(previous)) {
    throw new TypeError("A lista de módulos gerados está inválida.");
  }

  const stale = previous.filter(
    (name): name is string =>
      typeof name === "string" &&
      /^(?:app-)?[a-z0-9]+\.js$/.test(name) &&
      !current.has(name),
  );
  const latest = JSON.stringify([...current]);
  await record(stale.length ? JSON.stringify([...current, ...stale]) : latest);

  return async () => {
    for (const name of stale) {
      const obsolete = Bun.file(`dist/modules/${name}`);

      if (await obsolete.exists()) {
        await obsolete.delete();
      }
    }

    if (stale.length) {
      await record(latest);
    }
  };
}

async function record(modules: string) {
  const temporary = `${ledger}.${crypto.randomUUID()}.tmp`;

  await Bun.write(temporary, modules);
  await rename(temporary, ledger);
}
