import { openBucket } from "../binding";
import { editionMedia, type Media } from "../media";
import type { Options } from "../runtime";
import type { Bucket } from "./assets";
import { upload } from "./upload";

export * from "./assets";

export async function bucket(options: Options): Promise<Bucket> {
  return openBucket(options.config, Boolean(options.local), options["persist-to"]);
}

export async function deployR2(
  source: Media,
  options: Options,
  include = options.editions,
) {
  const client = options.dry ? undefined : await bucket(options);

  try {
    await upload(source, options, client, include ? editionMedia() : undefined);
  } finally {
    if (client) {
      console.error("R2 · encerrando a conexão");
      const timer = setInterval(
        () => console.error("R2 · aguardando o encerramento da conexão"),
        15_000,
      );

      try {
        await client.close();
      } finally {
        clearInterval(timer);
      }
    }
  }
}
