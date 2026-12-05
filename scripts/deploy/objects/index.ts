import { openBucket } from "../binding";
import type { Media } from "../media";
import type { Options } from "../runtime";
import { upload } from "./upload";

export async function deployR2(
  source: Media,
  options: Options,
  uncertain: Set<string>,
) {
  const client = await openBucket(
    options.config,
    Boolean(options.local),
    options["persist-to"],
  );

  try {
    await upload(source, options, client, uncertain);
  } finally {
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
