import registry from "../../../resources/formats.json";

import { permutation, physicalPages, valid } from "./positions";

type Group = (typeof registry)[number];
type Variant = Group["variants"][number];

const entries = new Map<string, { key: string }>();

for (const group of registry) {
  for (const option of group.variants) {
    const { key } = option;
    const record = entries.has(key) ? null : format(group, option);

    entries.set(key, record ?? { key });
  }
}

const records = JSON.stringify([...entries.values()]);
export const formats = `'${records.replaceAll("'", "''")}'`;

function format(
  { board, year, parent, source, total, native, phase, kind }: Group,
  option: Variant,
) {
  const { key, positions } = option;
  const own = new Set(native);
  const common = (number: number) => valid(number, total) && !own.has(number);

  const pages = physicalPages(option.pages, total);

  if (
    !pages ||
    !Number.isSafeInteger(total) ||
    own.size !== native.length ||
    !native.length ||
    !native.every((number) => valid(number, total)) ||
    !permutation(positions, common) ||
    source === option.source ||
    parent === key
  ) {
    return null;
  }

  const numbers = Object.fromEntries(
    positions.map(([print, origin]) => [origin, print]),
  );

  return {
    board,
    year,
    phase,
    kind,
    parent,
    source,
    total,
    native,
    key,
    url: option.source,
    numbers,
    pages,
  };
}
