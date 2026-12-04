export interface Environment {
  DB: D1Database;
  R2: R2Bucket;
  WEB_ORIGIN?: string;
  R2_BUCKET?: string;
}

export interface Context {
  request: Request;
  env: Environment;
  path: string[];
  query: URLSearchParams;
}
