import type { ByteRange } from "../http";
import { byteRange, conditionalStatus, needsMetadata, reply } from "../http";
import { isStorageKey } from "../keys";

export class AssetStorage {
  constructor(private readonly bucket: Pick<R2Bucket, "head" | "get">) {}

  async read(request: Request, key: string, mime: string): Promise<Response | null> {
    if (!isStorageKey(key) || !["GET", "HEAD"].includes(request.method)) {
      return null;
    }

    if (!needsMetadata(request)) {
      return this.full(key, mime);
    }

    const object = await this.bucket.head(key);

    if (!object) {
      return null;
    }

    const status = conditionalStatus(request.headers, object);

    if (status !== 200 || request.method === "HEAD") {
      return reply(object, mime, status);
    }

    return this.selection(request, object, mime);
  }

  private async selection(request: Request, object: R2Object, mime: string) {
    const range = byteRange(request.headers, object);

    if (range === null) {
      return reply(object, mime, 416);
    }

    if (range) {
      return this.partial(request, object, mime, range);
    }

    return this.full(object.key, mime, request.headers);
  }

  private async partial(
    request: Request,
    object: R2Object,
    mime: string,
    range: ByteRange,
  ) {
    const current = await this.bucket.get(object.key, {
      range,
      onlyIf: { etagMatches: object.etag },
    });

    if (!current) {
      return null;
    }

    if ("body" in current) {
      if (current.version === object.version) {
        return reply(current, mime, 206, current.body, range);
      }

      await current.body.cancel();
    }

    return this.full(object.key, mime, request.headers);
  }

  private async full(key: string, mime: string, conditions?: Headers) {
    const current = await this.bucket.get(key);

    if (!current) {
      return null;
    }

    const status = conditions ? conditionalStatus(conditions, current) : 200;

    if (status !== 200) {
      await current.body.cancel();

      return reply(current, mime, status);
    }

    return reply(current, mime, status, current.body);
  }
}
