import type { EssayLibraryDto } from "@atlas/core";

import { retrieve } from "@/application/data";

export function writingLibrary(request: Request) {
  return retrieve<EssayLibraryDto>("/biblioteca-redacoes", undefined, request);
}
