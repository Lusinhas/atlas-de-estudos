import { useId, useState } from "react";
import {
  flag,
  parseTone,
  record,
  type Tone,
  text,
  toneColor,
} from "~/ui/visuals/shared";

export type PedigreeSex = "male" | "female" | "unknown";

export type PedigreeStatus = "Afetado" | "Portador" | "Não afetado";

export type PedigreeMember = {
  id: string;
  label?: string;
  displayLabel: string;
  noteLabel: string;
  generationLabel: string;
  sex: PedigreeSex;
  affected: boolean;
  carrier: boolean;
  deceased: boolean;
  partner?: string;
  parents?: [string, string];
  tone: Tone;
  note?: string;
};

export type PedigreeGeneration = {
  label: string;
  members: PedigreeMember[];
};

export type PedigreeData = {
  generations: PedigreeGeneration[];
};

type PlacedMember = PedigreeMember & {
  x: number;
  y: number;
  genIndex: number;
  orderIndex: number;
};

type UnionLine = {
  key: string;
  path: string;
  anchorX: number;
  anchorY: number;
};

type SibshipLine = {
  key: string;
  paths: string[];
};

type PedigreeLayout = {
  width: number;
  height: number;
  rows: Array<{ key: string; label: string; y: number }>;
  members: PlacedMember[];
  unions: UnionLine[];
  sibships: SibshipLine[];
};

const TOP_PAD = 42;
const BOTTOM_PAD = 50;
const LEFT_PAD = 56;
const RIGHT_PAD = 44;
const GEN_GAP = 104;
const PARTNER_GAP = 64;
const MEMBER_GAP = 86;
const HALF = 14;
const DIAMOND_HALF = 16;

export function parsePedigree(source: Record<string, unknown>): PedigreeData | null {
  if (!Array.isArray(source.generations)) {
    return null;
  }

  const seenIds = new Set<string>();
  const generations: PedigreeGeneration[] = [];

  for (const [genIndex, rawGen] of source.generations.entries()) {
    const genObj = record(rawGen);

    if (!genObj || !Array.isArray(genObj.members)) {
      continue;
    }

    const genLabel = text(genObj.label) ?? toRoman(generations.length + 1);
    const members: PedigreeMember[] = [];

    for (const [memberIndex, rawMember] of genObj.members.entries()) {
      const parsed = parseMember(rawMember, genLabel, genIndex, memberIndex, seenIds);

      if (parsed) {
        members.push(parsed);
      }
    }

    if (members.length > 0) {
      generations.push({ label: genLabel, members });
    }
  }

  return generations.length > 0 ? { generations } : null;
}

export function memberStatus(
  member: Pick<PedigreeMember, "affected" | "carrier">,
): PedigreeStatus {
  if (member.affected) {
    return "Afetado";
  }

  if (member.carrier) {
    return "Portador";
  }

  return "Não afetado";
}

export function toRoman(value: number): string {
  const num = Math.trunc(value);

  if (!Number.isFinite(value) || num <= 0 || num > 3999) {
    return String(value);
  }

  const thousands = ["", "M", "MM", "MMM"];
  const hundreds = ["", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"];
  const tens = ["", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"];
  const ones = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

  return (
    thousands[Math.floor(num / 1000)] +
    hundreds[Math.floor((num % 1000) / 100)] +
    tens[Math.floor((num % 100) / 10)] +
    ones[num % 10]
  );
}

export function PedigreeGraph({
  data,
  selectedId,
  onSelect,
  onClear,
}: {
  data: PedigreeData;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClear: () => void;
}) {
  const uid = useId().replaceAll(":", "-");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const layout = buildPedigreeLayout(data);
  const allMembers = layout.members;
  const hasUnknown = allMembers.some((member) => member.sex === "unknown");
  const hasAffected = allMembers.some((member) => member.affected);
  const hasCarrier = allMembers.some((member) => member.carrier && !member.affected);
  const hasDeceased = allMembers.some((member) => member.deceased);
  const sampleTone =
    allMembers.find((member) => member.affected || member.carrier)?.tone ?? "accent";

  return (
    <div className="graph-pedigree-wrap">
      <div
        className="graph-stage graph-pedigree-stage"
        style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
      >
        <svg
          className="graph-svg graph-pedigree-svg"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          aria-hidden="true"
        >
          <defs>
            {allMembers.map((member, index) => {
              if (!member.carrier || member.affected) {
                return null;
              }

              return (
                <clipPath key={member.id} id={`${uid}-half-${index}`}>
                  <rect x={member.x - 20} y={member.y - 20} width={20} height={40} />
                </clipPath>
              );
            })}
          </defs>
          <g className="graph-pedigree-rows">
            {layout.rows.map((row) => (
              <text
                key={row.key}
                className="graph-pedigree-roman"
                x={24}
                y={row.y + 5}
                textAnchor="middle"
              >
                {row.label}
              </text>
            ))}
          </g>
          <g className="graph-pedigree-connectors">
            {layout.unions.map((union) => (
              <path key={union.key} className="graph-pedigree-line" d={union.path} />
            ))}
            {layout.sibships.map((sibship) => (
              <path
                key={sibship.key}
                className="graph-pedigree-line"
                d={sibship.paths.join(" ")}
              />
            ))}
          </g>
          <g className="graph-pedigree-members">
            {allMembers.map((member, index) => {
              const selected = selectedId === member.id;
              const hovered = hoveredId === member.id;
              const clipId = `${uid}-half-${index}`;
              const fillTone = toneColor(member.tone);

              return (
                <g
                  key={member.id}
                  className="graph-pedigree-member"
                  data-selected={selected ? "true" : undefined}
                  data-hovered={hovered ? "true" : undefined}
                  data-sex={member.sex}
                >
                  {selected && renderSelectionHalo(member)}
                  {!selected &&
                    hovered &&
                    renderSelectionHalo(
                      member,
                      "graph-pedigree-ring graph-pedigree-ring-hover",
                    )}
                  {renderBaseShape(member, "var(--surface)")}
                  {member.affected && renderFillShape(member, fillTone)}
                  {!member.affected &&
                    member.carrier &&
                    renderFillShape(member, fillTone, `url(#${clipId})`)}
                  {renderStrokeShape(member, selected)}
                  {member.deceased && (
                    <g className="graph-pedigree-deceased">
                      <line
                        className="graph-pedigree-deceased-halo"
                        x1={member.x - 19}
                        y1={member.y + 19}
                        x2={member.x + 19}
                        y2={member.y - 19}
                      />
                      <line
                        className="graph-pedigree-deceased-mark"
                        x1={member.x - 19}
                        y1={member.y + 19}
                        x2={member.x + 19}
                        y2={member.y - 19}
                      />
                    </g>
                  )}
                  <text
                    className="graph-pedigree-label"
                    x={member.x}
                    y={member.y + 30}
                    textAnchor="middle"
                  >
                    {member.displayLabel}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        {allMembers.map((member) => {
          const status = memberStatus(member);
          const sexLabel = formatSex(member.sex);

          return (
            <button
              key={member.id}
              type="button"
              className="graph-hit"
              aria-pressed={selectedId === member.id}
              aria-label={`${member.noteLabel}, ${sexLabel}, ${status}`}
              style={{
                left: `${(member.x / layout.width) * 100}%`,
                top: `${(member.y / layout.height) * 100}%`,
                width: `${(44 / layout.width) * 100}%`,
                height: `${(44 / layout.height) * 100}%`,
              }}
              onPointerEnter={() => setHoveredId(member.id)}
              onPointerLeave={() =>
                setHoveredId((prev) => (prev === member.id ? null : prev))
              }
              onClick={() => onSelect(member.id)}
              onFocus={() => onSelect(member.id)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  onClear();
                }
              }}
            />
          );
        })}
      </div>
      <div className="graph-pedigree-legend" aria-hidden="true">
        <span className="graph-legend-item">
          <svg viewBox="0 0 18 18" className="graph-legend-icon" aria-hidden="true">
            <rect x={2} y={2} width={14} height={14} rx={1.5} />
          </svg>
          Masculino
        </span>
        <span className="graph-legend-item">
          <svg viewBox="0 0 18 18" className="graph-legend-icon" aria-hidden="true">
            <circle cx={9} cy={9} r={7} />
          </svg>
          Feminino
        </span>
        {hasUnknown && (
          <span className="graph-legend-item">
            <svg viewBox="0 0 18 18" className="graph-legend-icon" aria-hidden="true">
              <polygon points="9,1.5 16.5,9 9,16.5 1.5,9" />
            </svg>
            Indefinido
          </span>
        )}
        {hasAffected && (
          <span className="graph-legend-item">
            <svg viewBox="0 0 18 18" className="graph-legend-icon" aria-hidden="true">
              <rect
                x={2}
                y={2}
                width={14}
                height={14}
                rx={1.5}
                style={{ fill: toneColor(sampleTone) }}
              />
            </svg>
            Afetado
          </span>
        )}
        {hasCarrier && (
          <span className="graph-legend-item">
            <svg viewBox="0 0 18 18" className="graph-legend-icon" aria-hidden="true">
              <circle cx={9} cy={9} r={7} />
              <path
                d="M 9 2 A 7 7 0 0 0 9 16 Z"
                style={{ fill: toneColor(sampleTone), stroke: "none" }}
              />
              <circle cx={9} cy={9} r={7} style={{ fill: "none" }} />
            </svg>
            Portador
          </span>
        )}
        {hasDeceased && (
          <span className="graph-legend-item">
            <svg viewBox="0 0 18 18" className="graph-legend-icon" aria-hidden="true">
              <rect x={2} y={2} width={14} height={14} rx={1.5} />
              <line x1={1} y1={17} x2={17} y2={1} />
            </svg>
            Falecido
          </span>
        )}
      </div>
    </div>
  );
}

export function pedigreeNote(data: PedigreeData, selectedId: string | null) {
  if (!selectedId) {
    const total = data.generations.reduce((sum, gen) => sum + gen.members.length, 0);
    const genWord = data.generations.length === 1 ? "geração" : "gerações";
    const indWord = total === 1 ? "indivíduo" : "indivíduos";

    return `${data.generations.length} ${genWord}, ${total} ${indWord}. Clique em qualquer indivíduo para consultar o status e as anotações.`;
  }

  for (const gen of data.generations) {
    const member = gen.members.find((item) => item.id === selectedId);

    if (!member) {
      continue;
    }

    const status = memberStatus(member);
    const sexLabel = formatSex(member.sex);
    const deceasedPart = member.deceased ? " · Falecido" : "";
    const notePart = member.note ? ` — ${member.note}` : "";

    return (
      <>
        <strong>{member.noteLabel}</strong>
        {` · ${sexLabel} · ${status}${deceasedPart}${notePart}`}
      </>
    );
  }

  return null;
}

export function hasPedigreeMember(data: PedigreeData, targetId: string): boolean {
  return data.generations.some((gen) =>
    gen.members.some((member) => member.id === targetId),
  );
}

function parseMember(
  rawEntry: unknown,
  genLabel: string,
  genIndex: number,
  memberIndex: number,
  seenIds: Set<string>,
): PedigreeMember | null {
  const raw = record(rawEntry);

  if (!raw) {
    return null;
  }

  const id = text(raw.id) ?? `g${genIndex + 1}-${memberIndex + 1}`;

  if (seenIds.has(id)) {
    return null;
  }

  seenIds.add(id);

  const label = text(raw.label);
  const displayLabel = label ?? String(memberIndex + 1);
  const noteLabel = label ?? `${genLabel}-${memberIndex + 1}`;
  const sex = parseSex(raw.sex);
  const rawPartner = text(raw.partner);
  const partner = rawPartner && rawPartner !== id ? rawPartner : undefined;
  const parents = parseParents(raw.parents, id);

  return {
    id,
    label,
    displayLabel,
    noteLabel,
    generationLabel: genLabel,
    sex,
    affected: flag(raw.affected) ?? false,
    carrier: flag(raw.carrier) ?? false,
    deceased: flag(raw.deceased) ?? false,
    partner,
    parents,
    tone: parseTone(raw.tone, "accent"),
    note: text(raw.note),
  };
}

function parseSex(value: unknown): PedigreeSex {
  if (value === "male" || value === "female" || value === "unknown") {
    return value;
  }

  return "unknown";
}

function parseParents(value: unknown, memberId?: string): [string, string] | undefined {
  if (!Array.isArray(value) || value.length !== 2) {
    return undefined;
  }

  const first = text(value[0]);
  const second = text(value[1]);

  if (!first || !second || first === second) {
    return undefined;
  }

  if (memberId && (first === memberId || second === memberId)) {
    return undefined;
  }

  return [first, second];
}

function formatSex(sex: PedigreeSex): string {
  if (sex === "male") {
    return "Masculino";
  }

  if (sex === "female") {
    return "Feminino";
  }

  return "Sexo indefinido";
}

function buildPedigreeLayout(data: PedigreeData): PedigreeLayout {
  const partnerLookup = collectPartnerPairs(data.generations);
  const maxMembers = data.generations.reduce(
    (max, gen) => Math.max(max, gen.members.length),
    1,
  );
  let width = Math.max(540, LEFT_PAD + RIGHT_PAD + maxMembers * 88);
  const placedById = new Map<string, PlacedMember>();
  const rows: Array<{ key: string; label: string; y: number }> = [];
  const allPlaced: PlacedMember[] = [];

  for (const [genIndex, gen] of data.generations.entries()) {
    const y = TOP_PAD + genIndex * GEN_GAP;

    rows.push({ key: `${gen.label}-${genIndex}`, label: gen.label, y });

    const rowMembers = placeGenerationRow(
      gen.members,
      genIndex,
      y,
      width,
      partnerLookup,
      placedById,
    );

    for (const member of rowMembers) {
      placedById.set(member.id, member);
      allPlaced.push(member);
    }

    const rowRight = rowMembers.length > 0 ? rowMembers[rowMembers.length - 1].x : 0;

    width = Math.max(width, Math.ceil(rowRight + RIGHT_PAD));
  }

  const height = Math.max(
    180,
    TOP_PAD + Math.max(0, data.generations.length - 1) * GEN_GAP + BOTTOM_PAD,
  );
  const unions = buildUnions(allPlaced, partnerLookup);
  const unionByKey = new Map(unions.map((union) => [union.key, union]));
  const sibships = buildSibships(data.generations, placedById, unionByKey);

  return {
    width,
    height,
    rows,
    members: allPlaced,
    unions,
    sibships,
  };
}

function collectPartnerPairs(generations: PedigreeGeneration[]): Set<string> {
  const pairs = new Set<string>();
  const genByMember = new Map<string, number>();

  for (const [genIndex, gen] of generations.entries()) {
    for (const member of gen.members) {
      genByMember.set(member.id, genIndex);
    }
  }

  for (const gen of generations) {
    for (const member of gen.members) {
      if (
        member.partner &&
        member.partner !== member.id &&
        genByMember.get(member.partner) === genByMember.get(member.id)
      ) {
        pairs.add(pairKey(member.id, member.partner));
      }

      if (member.parents) {
        const [p1, p2] = member.parents;

        if (p1 === p2) {
          continue;
        }

        const g1 = genByMember.get(p1);
        const g2 = genByMember.get(p2);

        if (g1 !== undefined && g1 === g2) {
          pairs.add(pairKey(p1, p2));
        }
      }
    }
  }

  return pairs;
}

function placeGenerationRow(
  members: PedigreeMember[],
  genIndex: number,
  y: number,
  width: number,
  partnerPairs: Set<string>,
  placedById: Map<string, PlacedMember>,
): PlacedMember[] {
  const usableLeft = LEFT_PAD + 28;
  const usableRight = width - RIGHT_PAD;
  const center = (usableLeft + usableRight) / 2;
  const xs: number[] = [];

  for (let i = 0; i < members.length; i += 1) {
    if (i === 0) {
      xs.push(0);
      continue;
    }

    const prev = members[i - 1];
    const curr = members[i];
    const isPartner = partnerPairs.has(pairKey(prev.id, curr.id));

    xs.push(xs[i - 1] + (isPartner ? PARTNER_GAP : MEMBER_GAP));
  }

  const rowSpan = xs.length > 0 ? xs[xs.length - 1] : 0;
  let targetCenter = center;
  const desiredAnchors: number[] = [];

  for (const [index, member] of members.entries()) {
    const anchor = parentAnchorX(member, placedById);

    if (anchor !== null) {
      desiredAnchors.push(anchor - xs[index]);
    }
  }

  if (desiredAnchors.length > 0) {
    const avgOrigin =
      desiredAnchors.reduce((sum, val) => sum + val, 0) / desiredAnchors.length;

    targetCenter = avgOrigin + rowSpan / 2;
  }

  const minOrigin = usableLeft;
  const maxOrigin = Math.max(usableLeft, usableRight - rowSpan);
  const origin = Math.max(minOrigin, Math.min(maxOrigin, targetCenter - rowSpan / 2));

  return members.map((member, orderIndex) => ({
    ...member,
    x: round(origin + xs[orderIndex]),
    y,
    genIndex,
    orderIndex,
  }));
}

function parentAnchorX(
  member: PedigreeMember,
  placedById: Map<string, PlacedMember>,
): number | null {
  if (!member.parents || member.parents[0] === member.parents[1]) {
    return null;
  }

  const p1 = placedById.get(member.parents[0]);
  const p2 = placedById.get(member.parents[1]);

  if (p1 && p2) {
    return (p1.x + p2.x) / 2;
  }

  return p1?.x ?? p2?.x ?? null;
}

function buildUnions(members: PlacedMember[], partnerPairs: Set<string>): UnionLine[] {
  const byId = new Map(members.map((member) => [member.id, member]));
  const unions: UnionLine[] = [];

  for (const key of partnerPairs) {
    const [idA, idB] = key.split("\0");
    const mA = byId.get(idA);
    const mB = byId.get(idB);

    if (!mA || !mB || mA.id === mB.id || mA.genIndex !== mB.genIndex) {
      continue;
    }

    const left = mA.x <= mB.x ? mA : mB;
    const right = mA.x <= mB.x ? mB : mA;
    const hasBetween = members.some(
      (other) =>
        other.genIndex === left.genIndex &&
        other.x > left.x + 1 &&
        other.x < right.x - 1,
    );
    const midX = round((left.x + right.x) / 2);

    if (!hasBetween) {
      const startX = round(left.x + symbolHalf(left.sex));
      const endX = round(right.x - symbolHalf(right.sex));

      unions.push({
        key,
        path: `M ${startX} ${left.y} H ${endX}`,
        anchorX: midX,
        anchorY: left.y,
      });
    } else {
      const dropY = left.y + 22;
      const startY = left.y + symbolHalf(left.sex);
      const endY = right.y + symbolHalf(right.sex);

      unions.push({
        key,
        path: `M ${left.x} ${startY} V ${dropY} H ${right.x} V ${endY}`,
        anchorX: midX,
        anchorY: dropY,
      });
    }
  }

  return unions;
}

function buildSibships(
  generations: PedigreeGeneration[],
  placedById: Map<string, PlacedMember>,
  unionByKey: Map<string, UnionLine>,
): SibshipLine[] {
  const lines: SibshipLine[] = [];

  for (const [genIndex, gen] of generations.entries()) {
    const groups = new Map<string, PlacedMember[]>();

    for (const member of gen.members) {
      if (!member.parents || member.parents[0] === member.parents[1]) {
        continue;
      }

      const placed = placedById.get(member.id);

      if (!placed) {
        continue;
      }

      const key = pairKey(member.parents[0], member.parents[1]);
      const bucket = groups.get(key) ?? [];

      bucket.push(placed);
      groups.set(key, bucket);
    }

    const usedRanges: Array<[number, number, number]> = [];

    for (const [key, children] of groups.entries()) {
      const [idA, idB] = key.split("\0");
      const pA = placedById.get(idA);
      const pB = placedById.get(idB);

      if (!pA && !pB) {
        continue;
      }

      const union = unionByKey.get(key);
      const anchorX = union
        ? union.anchorX
        : pA && pB
          ? round((pA.x + pB.x) / 2)
          : (pA?.x ?? pB?.x ?? 0);
      const anchorY = union ? union.anchorY : Math.max(pA?.y ?? 0, pB?.y ?? 0);
      const childY = children[0].y;
      const minX = Math.min(anchorX, ...children.map((child) => child.x));
      const maxX = Math.max(anchorX, ...children.map((child) => child.x));
      let barY = childY - 34;

      for (const [prevMin, prevMax, prevY] of usedRanges) {
        if (minX <= prevMax && maxX >= prevMin && Math.abs(barY - prevY) < 6) {
          barY -= 8;
        }
      }

      usedRanges.push([minX, maxX, barY]);

      const paths: string[] = [];

      if (children.length === 1 && Math.abs(children[0].x - anchorX) < 0.8) {
        const child = children[0];
        const topY = child.y - symbolHalf(child.sex);

        paths.push(`M ${anchorX} ${anchorY} V ${topY}`);
      } else {
        paths.push(`M ${anchorX} ${anchorY} V ${barY}`);
        paths.push(`M ${round(minX)} ${barY} H ${round(maxX)}`);

        for (const child of children) {
          const topY = child.y - symbolHalf(child.sex);

          paths.push(`M ${child.x} ${barY} V ${topY}`);
        }
      }

      lines.push({ key: `${genIndex}-${gen.label}-${key}`, paths });
    }
  }

  return lines;
}

function symbolHalf(sex: PedigreeSex): number {
  return sex === "unknown" ? DIAMOND_HALF : HALF;
}

function renderSelectionHalo(member: PlacedMember, className = "graph-pedigree-ring") {
  if (member.sex === "male") {
    return (
      <rect
        className={className}
        x={member.x - HALF - 5}
        y={member.y - HALF - 5}
        width={(HALF + 5) * 2}
        height={(HALF + 5) * 2}
        rx={5}
      />
    );
  }

  if (member.sex === "female") {
    return <circle className={className} cx={member.x} cy={member.y} r={HALF + 5} />;
  }

  return (
    <polygon
      className={className}
      points={diamondPoints(member.x, member.y, DIAMOND_HALF + 5)}
    />
  );
}

function renderBaseShape(member: PlacedMember, fill: string) {
  if (member.sex === "male") {
    return (
      <rect
        x={member.x - HALF}
        y={member.y - HALF}
        width={HALF * 2}
        height={HALF * 2}
        rx={1.5}
        fill={fill}
      />
    );
  }

  if (member.sex === "female") {
    return <circle cx={member.x} cy={member.y} r={HALF} fill={fill} />;
  }

  return (
    <polygon points={diamondPoints(member.x, member.y, DIAMOND_HALF)} fill={fill} />
  );
}

function renderFillShape(member: PlacedMember, fill: string, clipPath?: string) {
  if (member.sex === "male") {
    return (
      <rect
        x={member.x - HALF}
        y={member.y - HALF}
        width={HALF * 2}
        height={HALF * 2}
        rx={1.5}
        fill={fill}
        clipPath={clipPath}
      />
    );
  }

  if (member.sex === "female") {
    return (
      <circle cx={member.x} cy={member.y} r={HALF} fill={fill} clipPath={clipPath} />
    );
  }

  return (
    <polygon
      points={diamondPoints(member.x, member.y, DIAMOND_HALF)}
      fill={fill}
      clipPath={clipPath}
    />
  );
}

function renderStrokeShape(member: PlacedMember, selected: boolean) {
  const className = selected
    ? "graph-pedigree-outline graph-pedigree-outline-selected"
    : "graph-pedigree-outline";

  if (member.sex === "male") {
    return (
      <rect
        className={className}
        x={member.x - HALF}
        y={member.y - HALF}
        width={HALF * 2}
        height={HALF * 2}
        rx={1.5}
      />
    );
  }

  if (member.sex === "female") {
    return <circle className={className} cx={member.x} cy={member.y} r={HALF} />;
  }

  return (
    <polygon
      className={className}
      points={diamondPoints(member.x, member.y, DIAMOND_HALF)}
    />
  );
}

function diamondPoints(x: number, y: number, r: number): string {
  return `${x},${y - r} ${x + r},${y} ${x},${y + r} ${x - r},${y}`;
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}\0${b}` : `${b}\0${a}`;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
