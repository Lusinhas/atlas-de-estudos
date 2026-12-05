import { localOptions } from "@scripts/local/host";
import {
  convertV4MiniflareOptions,
  Miniflare,
  Response as WorkerResponse,
} from "@scripts/node_modules/miniflare";
import { editor } from "~/platform/fixtures/catalog";
import { fixture } from "~/platform/hosting";

export const student = "estudante@example.invalid";

export async function candidateHost(restricted: boolean) {
  const site = await fixture(0, true, restricted, isolated);

  try {
    if (restricted) {
      const db = await site.host.getD1Database("DB", "atlas-backend");
      await db
        .prepare(`INSERT INTO student_users(id,email,password_hash,email_verified)
          SELECT 'replica-student',?,password_hash,1 FROM admin_users WHERE username=?`)
        .bind(student, editor)
        .run();
    }

    return site;
  } catch (error) {
    await site.close();
    throw error;
  }
}

async function isolated(site: { state: string; port: number }) {
  const options = await localOptions(site);
  for (const worker of options.workers) {
    worker.outboundService = () => new WorkerResponse(null, { status: 403 });
  }

  const host = new Miniflare(convertV4MiniflareOptions(options));

  try {
    await host.ready;
    return host;
  } catch (error) {
    await host.dispose();
    throw error;
  }
}
