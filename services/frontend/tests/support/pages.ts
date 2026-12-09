export type Page = {
  records: unknown[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type Sent = { id: string; payload: unknown; deleted: boolean };

export const large = {
  error: { code: "PAYLOAD_TOO_LARGE", message: "Registro grande demais." },
};

export const gone = {
  error: {
    code: "CURSOR_EXPIRED",
    message: "Este aparelho ficou muito tempo sem sincronizar.",
  },
};

export function notes(version: number, deleted: boolean): Page {
  const records = Array.from({ length: 5 }, (_, index) => ({
    id: `note:n${index}`,
    collection: "note",
    payload: deleted ? null : { value: { body: `Nota ${index}` }, deviceId: "outro" },
    version,
    updatedAt: "2026-12-08T10:00:00.000Z",
    deleted,
  }));

  return { records, nextCursor: String(version * 5), hasMore: false };
}
