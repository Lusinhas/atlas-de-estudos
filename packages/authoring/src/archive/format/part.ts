import { type ArchivePartSection, isSection } from "./sections";
import { archiveByteLimit, integer, invalidPlan, record } from "./values";

const endpoint = "/api/admin/export/part?";

export interface ArchivePart {
  number: number;
  section: ArchivePartSection;
  count: number;
  bytes: number;
  filename: string;
  url: string;
}

export function archivePart(input: unknown): ArchivePart {
  if (!record(input)) {
    return invalidPlan();
  }

  const { number, section, count, bytes, filename, url } = input;

  if (
    !integer(number, 1) ||
    !isSection(section) ||
    !integer(count, 1) ||
    !integer(bytes, 1) ||
    bytes > archiveByteLimit ||
    filename !== partName(number, section) ||
    !partUrl(url)
  ) {
    return invalidPlan();
  }

  return { number, section, count, bytes, filename, url };
}

export function partName(number: number, section: ArchivePartSection) {
  return `atlas-${String(number).padStart(5, "0")}-${section}.tar.gz`;
}

function partUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.startsWith(endpoint) &&
    value.length > endpoint.length &&
    !/[\s#\\]/.test(value)
  );
}
