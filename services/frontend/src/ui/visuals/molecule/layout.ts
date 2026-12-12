import type {
  ArrowSpec,
  AtomSpec,
  BondOrder,
  BondSpec,
  MoleculeSpec,
  RingSpec,
  SpeciesSpec,
} from "./parse";

export type FormulaPart = {
  id: string;
  text: string;
  sub: boolean;
};

export type AtomBox = {
  halfW: number;
  halfH: number;
};

export type ClippedBond = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dx: number;
  dy: number;
  length: number;
  ux: number;
  uy: number;
  nx: number;
  ny: number;
};

export type LonePairDot = {
  cx: number;
  cy: number;
};

export type PlacedLonePair = {
  id: string;
  angle: number;
  dots: [LonePairDot, LonePairDot];
};

export type PositionedAtom = {
  spec: AtomSpec;
  x: number;
  y: number;
  box: AtomBox;
  parts: FormulaPart[];
  lonePairs: PlacedLonePair[];
  chargePos?: [number, number];
  partialPos?: [number, number];
};

export type BondSegment = {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dashed?: boolean;
  thin?: boolean;
};

export type PositionedBond = {
  spec: BondSpec;
  clipped: ClippedBond;
  segments: BondSegment[];
  wedge?: string;
  labelPos?: [number, number];
  mid: [number, number];
  angle: number;
};

export type PositionedRing = {
  spec: RingSpec;
  cx: number;
  cy: number;
  r: number;
};

export type SpeciesLayout = {
  spec: SpeciesSpec;
  width: number;
  height: number;
  scale: number;
  atoms: PositionedAtom[];
  bonds: PositionedBond[];
  rings: PositionedRing[];
};

export type EquationConnector = { kind: "plus" } | { kind: "arrow"; arrow: ArrowSpec };

export type EquationEntry = {
  species: SpeciesLayout;
  before?: EquationConnector;
};

type Bounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

const TARGET_BOND_PX = 56;
const SMALL_DISTANCE_LIMIT = 15;
const DOUBLE_OFFSET = 3;
const TRIPLE_OFFSET = 4.5;
const HASH_BARS = 5;
const PAIR_DOT_HALF_GAP = 3.2;
const PAIR_CLEARANCE = 5.5;
const STAGE_PAD = 22;
const MIN_WIDTH = 108;
const MIN_HEIGHT = 88;
const TAU = Math.PI * 2;

export function splitFormula(input: string): FormulaPart[] {
  const trimmed = input.trim();

  if (!trimmed) {
    return [];
  }

  const parts: FormulaPart[] = [];
  let buffer = "";
  let index = 0;

  while (index < trimmed.length) {
    const ch = trimmed[index];
    const prev = index > 0 ? trimmed[index - 1] : "";

    if (isDigit(ch) && canSubscriptAfter(prev)) {
      if (buffer) {
        parts.push({ id: `p-${parts.length}`, text: buffer, sub: false });
        buffer = "";
      }

      let end = index + 1;

      while (end < trimmed.length && isDigit(trimmed[end])) {
        end += 1;
      }

      parts.push({
        id: `p-${parts.length}`,
        text: trimmed.slice(index, end),
        sub: true,
      });
      index = end;
      continue;
    }

    buffer += ch;
    index += 1;
  }

  if (buffer) {
    parts.push({ id: `p-${parts.length}`, text: buffer, sub: false });
  }

  return parts;
}

export function measureAtomBox(symbol: string): AtomBox {
  const parts = splitFormula(symbol);

  if (parts.length === 0) {
    return { halfW: 0, halfH: 0 };
  }

  let width = 0;
  let hasSub = false;

  for (const part of parts) {
    if (part.sub) {
      hasSub = true;
      width += part.text.length * 6.2;
      continue;
    }

    for (const ch of part.text) {
      width += charWidth(ch);
    }
  }

  return {
    halfW: round(Math.max(width / 2 + 4, 9.5)),
    halfH: hasSub ? 11.5 : 10.5,
  };
}

export function clipBond(
  from: [number, number],
  to: [number, number],
  fromSymbol: string,
  toSymbol: string,
): ClippedBond {
  const rawDx = to[0] - from[0];
  const rawDy = to[1] - from[1];
  const rawLength = Math.hypot(rawDx, rawDy);

  if (rawLength < 1e-6) {
    return {
      x1: from[0],
      y1: from[1],
      x2: to[0],
      y2: to[1],
      dx: 0,
      dy: 0,
      length: 0,
      ux: 1,
      uy: 0,
      nx: 0,
      ny: 1,
    };
  }

  const ux = rawDx / rawLength;
  const uy = rawDy / rawLength;
  const nx = -uy;
  const ny = ux;
  const fromBox = measureAtomBox(fromSymbol);
  const toBox = measureAtomBox(toSymbol);
  const rawStart = boxExit(fromBox, ux, uy);
  const rawEnd = boxExit(toBox, -ux, -uy);
  const maxTrim = Math.max(0, rawLength - 4);
  const totalTrim = rawStart + rawEnd;
  const factor = totalTrim > maxTrim && totalTrim > 0 ? maxTrim / totalTrim : 1;
  const startTrim = rawStart * factor;
  const endTrim = rawEnd * factor;
  const x1 = round(from[0] + ux * startTrim);
  const y1 = round(from[1] + uy * startTrim);
  const x2 = round(to[0] - ux * endTrim);
  const y2 = round(to[1] - uy * endTrim);
  const dx = round(x2 - x1);
  const dy = round(y2 - y1);

  return {
    x1,
    y1,
    x2,
    y2,
    dx,
    dy,
    length: round(Math.hypot(dx, dy)),
    ux,
    uy,
    nx,
    ny,
  };
}

export function placeLonePairs(
  center: [number, number],
  count: number,
  bondAngles: number[],
  box: AtomBox,
): PlacedLonePair[] {
  const total = Math.min(4, Math.max(0, Math.round(count)));

  if (total === 0) {
    return [];
  }

  const angles = selectPairAngles(total, bondAngles);

  return angles.map((angle, index) => {
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const edge = box.halfW > 0 || box.halfH > 0 ? boxExit(box, ux, uy) : 6.5;
    const radius = edge + PAIR_CLEARANCE;
    const px = center[0] + ux * radius;
    const py = center[1] + uy * radius;
    const tx = -uy * PAIR_DOT_HALF_GAP;
    const ty = ux * PAIR_DOT_HALF_GAP;

    return {
      id: `lp-${index + 1}`,
      angle: normalizeAngle(angle),
      dots: [
        { cx: round(px - tx), cy: round(py - ty) },
        { cx: round(px + tx), cy: round(py + ty) },
      ],
    };
  });
}

export function computeScale(species: SpeciesSpec): number {
  const byId = new Map(species.atoms.map((atom) => [atom.id, atom]));
  const bondLengths: number[] = [];

  for (const bond of species.bonds) {
    const a = byId.get(bond.from);
    const b = byId.get(bond.to);

    if (!a || !b) {
      continue;
    }

    const dist = Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1]);

    if (dist > 1e-6) {
      bondLengths.push(dist);
    }
  }

  if (bondLengths.length > 0) {
    const avg = bondLengths.reduce((sum, len) => sum + len, 0) / bondLengths.length;

    return avg < SMALL_DISTANCE_LIMIT ? TARGET_BOND_PX / avg : 1;
  }

  if (species.atoms.length < 2) {
    return 1;
  }

  const nearest: number[] = [];

  for (let i = 0; i < species.atoms.length; i += 1) {
    let minDist = Infinity;

    for (let j = 0; j < species.atoms.length; j += 1) {
      if (i === j) {
        continue;
      }

      const a = species.atoms[i].at;
      const b = species.atoms[j].at;
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);

      if (dist > 1e-6 && dist < minDist) {
        minDist = dist;
      }
    }

    if (Number.isFinite(minDist)) {
      nearest.push(minDist);
    }
  }

  if (nearest.length === 0) {
    return 1;
  }

  const avg = nearest.reduce((sum, len) => sum + len, 0) / nearest.length;

  return avg < SMALL_DISTANCE_LIMIT ? TARGET_BOND_PX / avg : 1;
}

export function layoutSpecies(species: SpeciesSpec): SpeciesLayout {
  const scale = computeScale(species);
  const rawAtoms = species.atoms.map((spec) => ({
    spec,
    x: spec.at[0] * scale,
    y: spec.at[1] * scale,
    box: measureAtomBox(spec.symbol),
    parts: splitFormula(spec.symbol),
    lonePairs: [] as PlacedLonePair[],
    chargePos: undefined as [number, number] | undefined,
    partialPos: undefined as [number, number] | undefined,
  }));
  const atomById = new Map(rawAtoms.map((atom) => [atom.spec.id, atom]));
  const angleMap = new Map<string, number[]>();

  for (const bond of species.bonds) {
    const a = atomById.get(bond.from);
    const b = atomById.get(bond.to);

    if (!a || !b) {
      continue;
    }

    pushAngle(angleMap, a.spec.id, Math.atan2(b.y - a.y, b.x - a.x));
    pushAngle(angleMap, b.spec.id, Math.atan2(a.y - b.y, a.x - b.x));
  }

  for (const atom of rawAtoms) {
    if (atom.spec.lonePairs > 0) {
      atom.lonePairs = placeLonePairs(
        [atom.x, atom.y],
        atom.spec.lonePairs,
        angleMap.get(atom.spec.id) ?? [],
        atom.box,
      );
    }

    if (atom.spec.charge) {
      atom.chargePos = [
        atom.x + Math.max(atom.box.halfW, 8) + 2,
        atom.y - Math.max(atom.box.halfH, 8) + 2,
      ];
    }

    if (atom.spec.partial) {
      let topY = atom.y - Math.max(atom.box.halfH, 8);

      for (const pair of atom.lonePairs) {
        for (const dot of pair.dots) {
          if (dot.cy < atom.y) {
            topY = Math.min(topY, dot.cy - 3);
          }
        }
      }

      atom.partialPos = [atom.x, topY - 5];
    }
  }

  const rawRings: PositionedRing[] = species.rings.map((spec) => ({
    spec,
    cx: spec.center[0] * scale,
    cy: spec.center[1] * scale,
    r: spec.radius * scale,
  }));
  const centroid = computeCentroid(rawAtoms);
  const rawBonds: PositionedBond[] = [];

  for (const bond of species.bonds) {
    const a = atomById.get(bond.from);
    const b = atomById.get(bond.to);

    if (!a || !b) {
      continue;
    }

    rawBonds.push(buildBond(bond, a, b, rawRings, centroid));
  }

  const bounds = measureBounds(rawAtoms, rawBonds, rawRings);
  const spanX = Math.max(0, bounds.maxX - bounds.minX);
  const spanY = Math.max(0, bounds.maxY - bounds.minY);
  const width = Math.max(MIN_WIDTH, Math.ceil(spanX + STAGE_PAD * 2));
  const height = Math.max(MIN_HEIGHT, Math.ceil(spanY + STAGE_PAD * 2));
  const shiftX = (width - spanX) / 2 - bounds.minX;
  const shiftY = (height - spanY) / 2 - bounds.minY;

  return {
    spec: species,
    width,
    height,
    scale,
    atoms: rawAtoms.map((atom) => shiftAtom(atom, shiftX, shiftY)),
    bonds: rawBonds.map((bond) => shiftBond(bond, shiftX, shiftY)),
    rings: rawRings.map((ring) => ({
      spec: ring.spec,
      cx: round(ring.cx + shiftX),
      cy: round(ring.cy + shiftY),
      r: round(ring.r),
    })),
  };
}

export function buildEquation(spec: MoleculeSpec): EquationEntry[] {
  const layouts = spec.species.map((entry) => layoutSpecies(entry));
  const hasRoles = spec.species.some((entry) => entry.role !== undefined);
  const fallbackArrow: ArrowSpec = spec.arrow ?? { kind: "forward" };

  return layouts.map((species, index) => {
    if (index === 0) {
      return { species };
    }

    const prevRole = spec.species[index - 1].role;
    const currRole = spec.species[index].role;

    if (hasRoles) {
      if (prevRole && currRole && prevRole === currRole) {
        return { species, before: { kind: "plus" } };
      }

      if (prevRole && currRole && prevRole !== currRole) {
        return { species, before: { kind: "arrow", arrow: fallbackArrow } };
      }
    } else if (spec.arrow) {
      return { species, before: { kind: "arrow", arrow: spec.arrow } };
    }

    return { species };
  });
}

function buildBond(
  spec: BondSpec,
  from: PositionedAtom,
  to: PositionedAtom,
  rings: PositionedRing[],
  centroid: [number, number],
): PositionedBond {
  const clipped = clipBond(
    [from.x, from.y],
    [to.x, to.y],
    from.spec.symbol,
    to.spec.symbol,
  );
  const mid: [number, number] = [
    (clipped.x1 + clipped.x2) / 2,
    (clipped.y1 + clipped.y2) / 2,
  ];
  const angle = Math.atan2(clipped.dy, clipped.dx);
  const geometry = bondGeometry(spec.order, clipped, mid, rings, centroid);
  const labelPos = spec.label ? computeBondLabel(spec.order, clipped, mid) : undefined;

  return {
    spec,
    clipped,
    segments: geometry.segments,
    wedge: geometry.wedge,
    labelPos,
    mid,
    angle,
  };
}

function bondGeometry(
  order: BondOrder,
  clipped: ClippedBond,
  mid: [number, number],
  rings: PositionedRing[],
  centroid: [number, number],
): { segments: BondSegment[]; wedge?: string } {
  const { x1, y1, x2, y2, dx, dy, length, ux, uy, nx, ny } = clipped;

  if (order === 2) {
    return {
      segments: [
        offsetSegment("s-1", x1, y1, x2, y2, nx, ny, DOUBLE_OFFSET),
        offsetSegment("s-2", x1, y1, x2, y2, nx, ny, -DOUBLE_OFFSET),
      ],
    };
  }

  if (order === 3) {
    return {
      segments: [
        { ...offsetSegment("s-1", x1, y1, x2, y2, nx, ny, -TRIPLE_OFFSET), thin: true },
        { id: "s-2", x1, y1, x2, y2, thin: true },
        { ...offsetSegment("s-3", x1, y1, x2, y2, nx, ny, TRIPLE_OFFSET), thin: true },
      ],
    };
  }

  if (order === "aromatic") {
    const ref = nearestRingCenter(mid, rings) ?? centroid;
    const dot = (ref[0] - mid[0]) * nx + (ref[1] - mid[1]) * ny;
    const inward = dot >= 0 ? 1 : -1;
    const trim = length > 18 ? 3 : 0;
    const ix1 = x1 + ux * trim;
    const iy1 = y1 + uy * trim;
    const ix2 = x2 - ux * trim;
    const iy2 = y2 - uy * trim;

    return {
      segments: [
        offsetSegment("s-1", x1, y1, x2, y2, nx, ny, -inward * 2),
        {
          ...offsetSegment("s-2", ix1, iy1, ix2, iy2, nx, ny, inward * 2.5),
          dashed: true,
        },
      ],
    };
  }

  if (order === "dashed") {
    return { segments: [{ id: "s-1", x1, y1, x2, y2, dashed: true }] };
  }

  if (order === "wedge") {
    const tip = 0.6;
    const base = 5;
    const points = [
      `${x1 + nx * tip},${y1 + ny * tip}`,
      `${x2 + nx * base},${y2 + ny * base}`,
      `${x2 - nx * base},${y2 - ny * base}`,
      `${x1 - nx * tip},${y1 - ny * tip}`,
    ].join(" ");

    return { segments: [], wedge: points };
  }

  if (order === "hash") {
    const segments: BondSegment[] = [];

    for (let i = 0; i < HASH_BARS; i += 1) {
      const ratio = i / (HASH_BARS - 1);
      const t = 0.14 + ratio * 0.76;
      const half = 1.4 + ratio * 3.6;
      const bx = x1 + dx * t;
      const by = y1 + dy * t;

      segments.push({
        id: `h-${i + 1}`,
        x1: bx - nx * half,
        y1: by - ny * half,
        x2: bx + nx * half,
        y2: by + ny * half,
        thin: true,
      });
    }

    return { segments };
  }

  return { segments: [{ id: "s-1", x1, y1, x2, y2 }] };
}

function computeBondLabel(
  order: BondOrder,
  clipped: ClippedBond,
  mid: [number, number],
): [number, number] {
  let nx = clipped.nx;
  let ny = clipped.ny;

  if (ny > 0.15 || (Math.abs(ny) <= 0.15 && nx < 0)) {
    nx = -nx;
    ny = -ny;
  }

  const distance = order === 3 ? 15 : order === 2 || order === "aromatic" ? 13 : 11;

  return [mid[0] + nx * distance, mid[1] + ny * distance];
}

function selectPairAngles(count: number, bondAngles: number[]): number[] {
  if (bondAngles.length === 0) {
    const angles: number[] = [];

    for (let i = 0; i < count; i += 1) {
      angles.push(normalizeAngle(-Math.PI / 2 + (i * TAU) / count));
    }

    return angles;
  }

  const sorted = bondAngles.map((angle) => normalizeAngle(angle)).sort((a, b) => a - b);
  const gaps = sorted.map((start, index) => {
    const next = index + 1 < sorted.length ? sorted[index + 1] : sorted[0] + TAU;

    return { start, span: Math.max(0, next - start), assigned: 0 };
  });

  for (let i = 0; i < count; i += 1) {
    let best = gaps[0];
    let bestScore = -1;

    for (const gap of gaps) {
      const score = gap.span / (gap.assigned + 1);

      if (score > bestScore) {
        best = gap;
        bestScore = score;
      }
    }

    best.assigned += 1;
  }

  const chosen: number[] = [];

  for (const gap of gaps) {
    for (let j = 0; j < gap.assigned; j += 1) {
      const offset = (gap.span * (j + 1)) / (gap.assigned + 1);

      chosen.push(normalizeAngle(gap.start + offset));
    }
  }

  return chosen;
}

function measureBounds(
  atoms: PositionedAtom[],
  bonds: PositionedBond[],
  rings: PositionedRing[],
): Bounds {
  const bounds: Bounds = {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
  };

  for (const atom of atoms) {
    const padX = Math.max(atom.box.halfW, atom.spec.highlight ? 16 : 6);
    const padY = Math.max(atom.box.halfH, atom.spec.highlight ? 16 : 6);

    expandBounds(bounds, atom.x - padX, atom.y - padY);
    expandBounds(bounds, atom.x + padX, atom.y + padY);

    for (const pair of atom.lonePairs) {
      for (const dot of pair.dots) {
        expandBounds(bounds, dot.cx - 3, dot.cy - 3);
        expandBounds(bounds, dot.cx + 3, dot.cy + 3);
      }
    }

    if (atom.chargePos && atom.spec.charge) {
      const width = atom.spec.charge.length * 7 + 4;

      expandBounds(bounds, atom.chargePos[0], atom.chargePos[1] - 10);
      expandBounds(bounds, atom.chargePos[0] + width, atom.chargePos[1] + 4);
    }

    if (atom.partialPos && atom.spec.partial) {
      const half = atom.spec.partial.length * 4 + 4;

      expandBounds(bounds, atom.partialPos[0] - half, atom.partialPos[1] - 11);
      expandBounds(bounds, atom.partialPos[0] + half, atom.partialPos[1] + 3);
    }
  }

  for (const ring of rings) {
    expandBounds(bounds, ring.cx - ring.r - 2, ring.cy - ring.r - 2);
    expandBounds(bounds, ring.cx + ring.r + 2, ring.cy + ring.r + 2);
  }

  for (const bond of bonds) {
    if (bond.spec.order === "wedge" || bond.spec.order === "hash") {
      expandBounds(bounds, bond.clipped.x2 - 6, bond.clipped.y2 - 6);
      expandBounds(bounds, bond.clipped.x2 + 6, bond.clipped.y2 + 6);
    }

    if (bond.labelPos && bond.spec.label) {
      const half = bond.spec.label.length * 3.6 + 6;

      expandBounds(bounds, bond.labelPos[0] - half, bond.labelPos[1] - 8);
      expandBounds(bounds, bond.labelPos[0] + half, bond.labelPos[1] + 8);
    }
  }

  if (!Number.isFinite(bounds.minX)) {
    return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
  }

  return bounds;
}

function shiftAtom(atom: PositionedAtom, dx: number, dy: number): PositionedAtom {
  return {
    ...atom,
    x: round(atom.x + dx),
    y: round(atom.y + dy),
    lonePairs: atom.lonePairs.map((pair) => ({
      id: pair.id,
      angle: pair.angle,
      dots: [
        { cx: round(pair.dots[0].cx + dx), cy: round(pair.dots[0].cy + dy) },
        { cx: round(pair.dots[1].cx + dx), cy: round(pair.dots[1].cy + dy) },
      ],
    })),
    chargePos: atom.chargePos
      ? [round(atom.chargePos[0] + dx), round(atom.chargePos[1] + dy)]
      : undefined,
    partialPos: atom.partialPos
      ? [round(atom.partialPos[0] + dx), round(atom.partialPos[1] + dy)]
      : undefined,
  };
}

function shiftBond(bond: PositionedBond, dx: number, dy: number): PositionedBond {
  return {
    ...bond,
    clipped: {
      ...bond.clipped,
      x1: round(bond.clipped.x1 + dx),
      y1: round(bond.clipped.y1 + dy),
      x2: round(bond.clipped.x2 + dx),
      y2: round(bond.clipped.y2 + dy),
    },
    segments: bond.segments.map((segment) => ({
      ...segment,
      x1: round(segment.x1 + dx),
      y1: round(segment.y1 + dy),
      x2: round(segment.x2 + dx),
      y2: round(segment.y2 + dy),
    })),
    wedge: bond.wedge ? shiftPolygon(bond.wedge, dx, dy) : undefined,
    labelPos: bond.labelPos
      ? [round(bond.labelPos[0] + dx), round(bond.labelPos[1] + dy)]
      : undefined,
    mid: [round(bond.mid[0] + dx), round(bond.mid[1] + dy)],
  };
}

function shiftPolygon(points: string, dx: number, dy: number): string {
  return points
    .split(" ")
    .map((pair) => {
      const [px, py] = pair.split(",").map(Number);

      return `${round(px + dx)},${round(py + dy)}`;
    })
    .join(" ");
}

function offsetSegment(
  id: string,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  nx: number,
  ny: number,
  offset: number,
): BondSegment {
  return {
    id,
    x1: x1 + nx * offset,
    y1: y1 + ny * offset,
    x2: x2 + nx * offset,
    y2: y2 + ny * offset,
  };
}

function nearestRingCenter(
  point: [number, number],
  rings: PositionedRing[],
): [number, number] | null {
  let best: [number, number] | null = null;
  let bestDist = Infinity;

  for (const ring of rings) {
    const dist = Math.hypot(ring.cx - point[0], ring.cy - point[1]);

    if (dist < bestDist) {
      bestDist = dist;
      best = [ring.cx, ring.cy];
    }
  }

  return best;
}

function computeCentroid(atoms: PositionedAtom[]): [number, number] {
  if (atoms.length === 0) {
    return [0, 0];
  }

  let sx = 0;
  let sy = 0;

  for (const atom of atoms) {
    sx += atom.x;
    sy += atom.y;
  }

  return [sx / atoms.length, sy / atoms.length];
}

function boxExit(box: AtomBox, ux: number, uy: number): number {
  if (box.halfW <= 0 && box.halfH <= 0) {
    return 0;
  }

  const tx = Math.abs(ux) > 1e-6 ? box.halfW / Math.abs(ux) : Infinity;
  const ty = Math.abs(uy) > 1e-6 ? box.halfH / Math.abs(uy) : Infinity;

  return Math.min(tx, ty);
}

function charWidth(ch: string): number {
  if (ch === "I" || ch === "l" || ch === "i" || ch === "1") {
    return 5;
  }

  if (ch >= "a" && ch <= "z") {
    return 7.8;
  }

  return 9.6;
}

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9";
}

function canSubscriptAfter(ch: string): boolean {
  if (!ch) {
    return false;
  }

  return (
    (ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z") || ch === ")" || ch === "]"
  );
}

function pushAngle(map: Map<string, number[]>, id: string, angle: number) {
  const existing = map.get(id);

  if (existing) {
    existing.push(normalizeAngle(angle));
    return;
  }

  map.set(id, [normalizeAngle(angle)]);
}

function expandBounds(bounds: Bounds, x: number, y: number) {
  if (x < bounds.minX) {
    bounds.minX = x;
  }

  if (x > bounds.maxX) {
    bounds.maxX = x;
  }

  if (y < bounds.minY) {
    bounds.minY = y;
  }

  if (y > bounds.maxY) {
    bounds.maxY = y;
  }
}

function normalizeAngle(angle: number): number {
  const mod = angle % TAU;

  return mod < 0 ? mod + TAU : mod;
}

function round(value: number): number {
  const cleaned = Math.round(value * 100) / 100;

  return cleaned === 0 ? 0 : cleaned;
}
