import { constants } from "node:fs";
import { cp, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Miniflare } from "miniflare";

type Start = (directory: string) => Promise<Miniflare>;
type Setup = (host: Miniflare) => Promise<void>;

export async function snapshot(start: Start, populate: Setup, seedHost = start) {
  const root = await mkdtemp(join(tmpdir(), "atlas-replicas-"));
  const template = join(root, "template");
  const remove = (directory: string) => rm(directory, { recursive: true, force: true });
  try {
    await mkdir(template);
    const host = await seedHost(template);
    try {
      await populate(host);
    } finally {
      await host.dispose();
    }
  } catch (error) {
    await remove(root);
    throw error;
  }

  async function open(setup: Setup) {
    const directory = await mkdtemp(join(root, "visit-"));
    let host: Miniflare | undefined;
    const close = async () => {
      try {
        await host?.dispose();
      } finally {
        await remove(directory);
      }
    };

    try {
      await cp(join(template, "v3"), join(directory, "v3"), {
        recursive: true,
        mode: constants.COPYFILE_FICLONE,
      });
      host = await start(directory);
      await setup(host);
      return { origin: (await host.ready).origin, host, close };
    } catch (error) {
      await close();
      throw error;
    }
  }

  return { open, close: () => remove(root) };
}
