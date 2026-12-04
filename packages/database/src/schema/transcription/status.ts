import { sql } from "drizzle-orm";

export const verified = sql`CASE WHEN json_valid("metadata")
  THEN json_extract("metadata", '$.transcription.status') END = 'verified'`;
