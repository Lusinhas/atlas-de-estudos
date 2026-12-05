import { resolve } from "node:path";
import { RemoteFiles } from "../database/archive/remote";
import { deployR2 } from "../objects";
import { publish } from "../publication/progress";
import type { Options, Wrangler } from "../runtime";
import { abandonMedia, registerMedia, reservations } from "./journal";
import type { planMedia } from "./plan";

export async function installMedia(
  options: Options,
  db: Wrangler,
  planned: ReturnType<typeof planMedia>,
) {
  const uncertain = new Set<string>();

  try {
    await mediaBatch(options, db, reservations(planned.staged));
    await deployR2(planned.media, options, uncertain);
    await mediaBatch(options, db, registerMedia(planned.staged));
  } catch (error) {
    try {
      await mediaBatch(options, db, abandonMedia(planned.staged, uncertain));
    } catch {
      console.error("A reconciliação retomará a publicação de mídias interrompida.");
    }

    throw error;
  }
}

async function mediaBatch(options: Options, db: Wrangler, sql: string[]) {
  const root = resolve(options.out, "editions-media");
  const files = new RemoteFiles(root, (options.local ? 4 : 16) * 1024 * 1024);
  files.add(sql);
  files.flush();
  await publish(files, (file) => db.importFile(file));
}
