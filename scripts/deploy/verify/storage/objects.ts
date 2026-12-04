import { sizes } from "../../inventory";
import { editionMedia, MediaSources } from "../../media";
import { assetChecksum, bucket, file, validateKeys, visit } from "../../objects";
import { bucketName, type MediaPackage, message, type Options } from "../../runtime";

export async function verifyObjects(source: MediaPackage, options: Options) {
  const files = new MediaSources(source, ...(options.editions ? [editionMedia()] : []));
  const rows = files.assets.slice(0, options.limit);
  const client = options.dry ? undefined : await bucket(options);
  const present: { key: string; bytes: number }[] = [];
  const issues: string[] = [];

  try {
    validateKeys(rows);
    const lookup = client ? await sizes(client, rows) : undefined;
    await visit(
      rows,
      issues,
      async (asset) => {
        if (!lookup) {
          file(files.root(asset), asset);
          present.push(asset);

          return;
        }

        const size = await lookup(asset.key);

        if (size !== asset.bytes) {
          throw new Error("Tamanho divergente ou objeto ausente.");
        }

        present.push({ key: asset.key, bytes: size });
      },
      options.concurrency,
    );
  } catch (error) {
    issues.push(message(error));
  } finally {
    await client?.close();
  }

  if (assetChecksum(rows) !== assetChecksum(present)) {
    issues.push("Checksum dos objetos divergente.");
  }

  return {
    report: {
      bucket: client?.name ?? bucketName(),
      total: rows.length,
      present: present.length,
    },
    issues,
  };
}
