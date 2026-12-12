import {
  flag,
  number,
  parseTone,
  point2,
  record,
  records,
  type Tone,
  text,
} from "~/ui/visuals/shared";

export type BondOrder = 1 | 2 | 3 | "aromatic" | "dashed" | "wedge" | "hash";

export type SpeciesRole = "reactant" | "product";

export type ArrowKind = "forward" | "equilibrium" | "resonance";

export type AtomSpec = {
  id: string;
  symbol: string;
  at: [number, number];
  charge?: string;
  partial?: string;
  lonePairs: number;
  tone?: Tone;
  highlight: boolean;
  note?: string;
};

export type BondSpec = {
  id: string;
  from: string;
  to: string;
  order: BondOrder;
  label?: string;
  tone?: Tone;
  note?: string;
};

export type RingSpec = {
  id: string;
  center: [number, number];
  radius: number;
  tone?: Tone;
  dashed: boolean;
};

export type SpeciesSpec = {
  id: string;
  label?: string;
  formula?: string;
  role?: SpeciesRole;
  note?: string;
  atoms: AtomSpec[];
  bonds: BondSpec[];
  rings: RingSpec[];
};

export type ArrowSpec = {
  kind: ArrowKind;
  above?: string;
  below?: string;
};

export type MoleculeSpec = {
  title?: string;
  caption?: string;
  alt?: string;
  species: SpeciesSpec[];
  arrow?: ArrowSpec;
};

const bondOrders = new Set<string>(["aromatic", "dashed", "wedge", "hash"]);

export function parseMolecule(input: unknown): MoleculeSpec | null {
  const source = record(input);

  if (!source) {
    return null;
  }

  const title = text(source.title);
  const caption = text(source.caption);
  const alt = text(source.alt);

  if (Array.isArray(source.species)) {
    const seen = new Set<string>();
    const species: SpeciesSpec[] = [];

    for (const entry of records(source.species)) {
      const parsed = parseSpecies(entry, species.length, seen);

      if (parsed) {
        species.push(parsed);
      }
    }

    if (species.length === 0) {
      return null;
    }

    return {
      title,
      caption,
      alt,
      species,
      arrow: parseArrow(source.arrow),
    };
  }

  const single = parseSpecies(source, 0, new Set<string>());

  if (!single) {
    return null;
  }

  return {
    title,
    caption,
    alt,
    species: [single],
  };
}

function parseSpecies(
  source: Record<string, unknown>,
  index: number,
  seenSpecies: Set<string>,
): SpeciesSpec | null {
  const atomIds = new Set<string>();
  const atoms: AtomSpec[] = [];

  for (const entry of records(source.atoms)) {
    const at = point2(entry.at);

    if (!at) {
      continue;
    }

    if (entry.symbol !== undefined && typeof entry.symbol !== "string") {
      continue;
    }

    const symbol = typeof entry.symbol === "string" ? entry.symbol.trim() : "";
    const baseId = text(entry.id) ?? `atom-${atoms.length + 1}`;
    const id = uniqueId(baseId, atomIds);

    atomIds.add(id);
    atoms.push({
      id,
      symbol,
      at,
      charge: text(entry.charge),
      partial: text(entry.partial),
      lonePairs: parseLonePairs(entry.lonePairs),
      tone: entry.tone !== undefined ? parseTone(entry.tone) : undefined,
      highlight: flag(entry.highlight) ?? false,
      note: text(entry.note),
    });
  }

  if (atoms.length === 0) {
    return null;
  }

  const bonds: BondSpec[] = [];

  for (const entry of records(source.bonds)) {
    const from = text(entry.from);
    const to = text(entry.to);

    if (!from || !to || from === to || !atomIds.has(from) || !atomIds.has(to)) {
      continue;
    }

    bonds.push({
      id: `bond-${bonds.length + 1}`,
      from,
      to,
      order: parseBondOrder(entry.order),
      label: text(entry.label),
      tone: entry.tone !== undefined ? parseTone(entry.tone) : undefined,
      note: text(entry.note),
    });
  }

  const rings: RingSpec[] = [];

  for (const entry of records(source.rings)) {
    const center = point2(entry.center);
    const radius = number(entry.radius);

    if (!center || radius === undefined || radius <= 0) {
      continue;
    }

    rings.push({
      id: `ring-${rings.length + 1}`,
      center,
      radius,
      tone: entry.tone !== undefined ? parseTone(entry.tone) : undefined,
      dashed: flag(entry.dashed) ?? false,
    });
  }

  const baseId = text(source.id) ?? `species-${index + 1}`;
  const id = uniqueId(baseId, seenSpecies);

  seenSpecies.add(id);

  return {
    id,
    label: text(source.label),
    formula: text(source.formula),
    role: parseRole(source.role),
    note: text(source.note),
    atoms,
    bonds,
    rings,
  };
}

function parseBondOrder(value: unknown): BondOrder {
  if (value === 1 || value === 2 || value === 3) {
    return value;
  }

  if (typeof value === "string") {
    const candidate = value.trim();

    if (bondOrders.has(candidate)) {
      return candidate as BondOrder;
    }
  }

  return 1;
}

function parseLonePairs(value: unknown): number {
  const count = number(value);

  if (count === undefined || count < 1) {
    return 0;
  }

  return Math.min(4, Math.round(count));
}

function parseRole(value: unknown): SpeciesRole | undefined {
  const role = text(value);

  if (role === "reactant" || role === "product") {
    return role;
  }

  return undefined;
}

function parseArrow(value: unknown): ArrowSpec | undefined {
  const source = record(value);

  if (!source) {
    return undefined;
  }

  const rawKind = text(source.kind);
  const kind: ArrowKind =
    rawKind === "equilibrium" || rawKind === "resonance" ? rawKind : "forward";

  return {
    kind,
    above: text(source.above),
    below: text(source.below),
  };
}

function uniqueId(candidate: string, seen: Set<string>): string {
  if (!seen.has(candidate)) {
    return candidate;
  }

  let suffix = 2;

  while (seen.has(`${candidate}-${suffix}`)) {
    suffix += 1;
  }

  return `${candidate}-${suffix}`;
}
