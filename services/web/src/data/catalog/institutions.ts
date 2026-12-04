import type { InstitutionRefDto } from "@atlas/core";

import { retrieve } from "./request";

export type InstitutionOption = Pick<InstitutionRefDto, "slug" | "shortName">;

export async function institutions(request: Request) {
  const directory = await retrieve<{ items: InstitutionOption[] }>(
    "/instituicoes",
    undefined,
    request,
  );

  return directory.items;
}
