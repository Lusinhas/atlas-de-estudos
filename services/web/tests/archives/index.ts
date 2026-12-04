import type { ArchivePart, ArchivePlan } from "@atlas/authoring";

export const part: ArchivePart = {
  number: 1,
  section: "assets",
  count: 2,
  bytes: 8192,
  filename: "atlas-00001-assets.tar.gz",
  url: "/api/admin/export/part?r=private&n=1",
};

export const plan: ArchivePlan = {
  version: 1,
  revision: "revision-a",
  totals: { assets: 2 },
  parts: [part],
};
