import type { MediaBinding } from "@atlas/storage/catalog";
import { assess } from "../assessment";
import { api, cache, type Service, screens, shell, transitions } from "../checks";
import { type Database, editorial } from "../editor";
import { pilots } from "../pilots";
import { mediaMaintenance, nativeStorage, type ScheduledApi } from "../storage";
import { transfer } from "../vault";

interface Bindings {
  API: ScheduledApi;
  R2: MediaBinding;
  DB: Database;
  QUERIES: string[];
  SITE: Service;
}

export default {
  async test(_controller: unknown, env: Bindings) {
    await env.DB.batch(env.QUERIES.map((sql) => env.DB.prepare(sql)));

    await nativeStorage(env.R2, env.SITE);
    await mediaMaintenance(env.API, env.DB, env.R2);

    await api(env.SITE);
    await assess(env.SITE);
    await transfer(env.SITE);
    await shell(env.SITE);
    await screens(env.SITE);
    await editorial(env.SITE, env.DB);
    await transitions(env.SITE);
    await cache(env.SITE);
    await pilots(env.SITE, env.DB);
  },
};
