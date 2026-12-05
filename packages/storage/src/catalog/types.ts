export interface MediaAsset {
  key: string;
  bytes: number;
  sourcePath: string;
  mime: string;
  location?: string;
}

interface Metadata {
  httpMetadata?: {
    contentType?: string;
    contentLanguage?: string;
    contentDisposition?: string;
    contentEncoding?: string;
    cacheControl?: string;
    cacheExpiry?: Date;
  };
  customMetadata?: Record<string, string>;
  storageClass?: string;
}

interface ObjectInfo {
  size: number;
  checksums?: { readonly sha256?: ArrayBuffer };
}

export interface ObjectBody extends Metadata, ObjectInfo {
  body: ReadableStream<Uint8Array>;
  arrayBuffer(): Promise<ArrayBuffer>;
}

interface Listing {
  objects: readonly { key: string; size: number }[];
  truncated: boolean;
  cursor?: string;
}

export interface MediaBinding {
  head(key: string): Promise<ObjectInfo | null>;
  get(key: string): Promise<ObjectBody | null>;
  put(
    key: string,
    body: ReadableStream<Uint8Array> | ArrayBuffer | Uint8Array,
    metadata: Metadata & {
      sha256?: ArrayBuffer;
      onlyIf?: { etagDoesNotMatch: string };
    },
  ): Promise<{ size: number } | null>;
  list(options: { prefix: string; limit: number; cursor?: string }): Promise<Listing>;
}
