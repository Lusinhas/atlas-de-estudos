import type { Api } from "~/application/routing";
import { read } from "~/features/editor/session/request";
import { resources } from "~/features/editor/session/route";
import type { Row } from "~/features/editor/session/state";

export async function overview(api: Api, admin: boolean) {
  const [counts, recent] = await Promise.all([
    totals(api),
    admin ? history(api) : Promise.resolve(undefined),
  ]);

  return { counts, recent };
}

async function totals(api: Api) {
  const entries = await Promise.all(
    Object.entries(resources).map(async ([key, [resource]]) => {
      return [key, await total(api, resource)] as const;
    }),
  );

  return Object.fromEntries(entries);
}

async function total(api: Api, resource: string) {
  try {
    const result = await read(api, `/api/admin/${resource}?pageSize=1`);

    return typeof result.total === "number" ? result.total : null;
  } catch {
    return null;
  }
}

async function history(api: Api): Promise<Row[]> {
  try {
    return (await read(api, "/api/admin/audit?pageSize=6")).items ?? [];
  } catch {
    return [];
  }
}
