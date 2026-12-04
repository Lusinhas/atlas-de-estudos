export interface MediaAsset {
  key: string;
  bytes: number;
  sourcePath: string;
  mime: string;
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

interface ObjectBody extends Metadata {
  size: number;
  body: ReadableStream<Uint8Array>;
  arrayBuffer(): Promise<ArrayBuffer>;
}

interface Listing {
  objects: readonly { key: string; size: number }[];
  truncated: boolean;
  cursor?: string;
}

export interface MediaBinding {
  head(key: string): Promise<{ size: number } | null>;
  get(key: string): Promise<ObjectBody | null>;
  put(
    key: string,
    body: ReadableStream<Uint8Array> | ArrayBuffer | Uint8Array,
    metadata: Metadata,
  ): Promise<{ size: number } | null>;
  list(options: { prefix: string; limit: number; cursor?: string }): Promise<Listing>;
}
