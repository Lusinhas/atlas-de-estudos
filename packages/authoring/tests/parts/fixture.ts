import type { ArchivePart, ArchivePlan } from "../../src";

export const lesson: ArchivePart = {
  number: 1,
  section: "lessons",
  count: 6,
  bytes: 8192,
  filename: "atlas-00001-lessons.tar.gz",
  url: "/api/admin/export/part?section=lessons&offset=0&number=1&revision=v1",
};

export const plan: ArchivePlan = {
  version: 1,
  revision: "v1",
  totals: { lessons: 6 },
  parts: [lesson],
};
