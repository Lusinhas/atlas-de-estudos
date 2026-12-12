import { Fragment, type ReactNode, useMemo, useState } from "react";
import { Frame, record, text, toneColor, toneSoft } from "~/ui/visuals/shared";
import {
  buildEquation,
  type FormulaPart,
  type PositionedAtom,
  type PositionedBond,
  type SpeciesLayout,
  splitFormula,
} from "./layout";
import {
  type ArrowSpec,
  type BondOrder,
  type MoleculeSpec,
  parseMolecule,
} from "./parse";

export type MoleculeProps = {
  item?: unknown;
  title?: string;
  caption?: ReactNode;
  alt?: string;
  label?: string;
  formula?: string;
  role?: string;
  note?: string;
  atoms?: unknown;
  bonds?: unknown;
  rings?: unknown;
  species?: unknown;
  arrow?: unknown;
};

export function Molecule(props: MoleculeProps) {
  const source = props.item !== undefined ? props.item : props;
  const parsed = useMemo(() => parseMolecule(source), [source]);
  const raw = record(source);
  const title = parsed?.title ?? text(raw?.title) ?? text(props.title);
  const alt = parsed?.alt ?? text(raw?.alt) ?? text(props.alt);
  const resolvedCaption = hasNode(props.caption)
    ? props.caption
    : (parsed?.caption ?? text(raw?.caption));
  const [selection, setSelection] = useState<{ item: unknown; id: string } | null>(
    null,
  );
  const selectedId =
    selection !== null && selection.item === source ? selection.id : null;

  function toggleSelection(id: string) {
    setSelection((prev) =>
      prev !== null && prev.item === source && prev.id === id
        ? null
        : { item: source, id },
    );
  }

  const entries = useMemo(() => (parsed ? buildEquation(parsed) : []), [parsed]);

  if (!parsed) {
    return (
      <Frame kind="molecule" title={title} alt={alt} caption={resolvedCaption}>
        <p className="molecule-empty">Sem dados para exibir a estrutura química.</p>
      </Frame>
    );
  }

  const hasConnectors = entries.some((entry) => entry.before !== undefined);
  const mode = entries.length === 1 ? "single" : hasConnectors ? "equation" : "compare";
  const note = resolveNote(parsed, selectedId);

  return (
    <Frame
      kind="molecule"
      title={title}
      alt={alt}
      caption={resolvedCaption}
      note={note}
      noteKey={selectedId ?? "default"}
    >
      <div className="molecule-equation" data-mode={mode}>
        {entries.map((entry) => (
          <Fragment key={entry.species.spec.id}>
            {entry.before?.kind === "plus" && <span className="molecule-plus">+</span>}
            {entry.before?.kind === "arrow" && (
              <ReactionArrow arrow={entry.before.arrow} />
            )}
            <SpeciesView
              layout={entry.species}
              hasMultiple={entries.length > 1}
              selectedId={selectedId}
              onSelect={toggleSelection}
            />
          </Fragment>
        ))}
      </div>
    </Frame>
  );
}

function SpeciesView({
  layout,
  hasMultiple,
  selectedId,
  onSelect,
}: {
  layout: SpeciesLayout;
  hasMultiple: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const { spec, width, height, atoms, bonds, rings } = layout;
  const speciesKey = `species:${spec.id}`;
  const speciesSelected = selectedId === speciesKey;
  const hasMeta = Boolean(spec.label || spec.formula);
  const canSelectSpecies = Boolean(spec.note) || (hasMultiple && hasMeta);
  const ariaLabel = spec.label
    ? spec.formula
      ? `${spec.label} (${spec.formula})`
      : spec.label
    : (spec.formula ?? "Estrutura química");

  return (
    <div
      className="molecule-species"
      data-role={spec.role}
      data-selected={speciesSelected ? "true" : undefined}
    >
      <div
        className="molecule-canvas"
        style={{
          width: `${width}px`,
          aspectRatio: `${width} / ${height}`,
        }}
      >
        <svg
          className="molecule-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={ariaLabel}
        >
          {rings.length > 0 && (
            <g className="molecule-rings">
              {rings.map((ring) => (
                <circle
                  key={ring.spec.id}
                  cx={ring.cx}
                  cy={ring.cy}
                  r={ring.r}
                  className="molecule-ring"
                  stroke={ring.spec.tone ? toneColor(ring.spec.tone) : undefined}
                  strokeDasharray={ring.spec.dashed ? "4 3" : undefined}
                />
              ))}
            </g>
          )}
          <g className="molecule-bonds">
            {bonds.map((bond) => {
              const bondKey = `bond:${spec.id}:${bond.spec.id}`;

              return (
                <BondGlyph
                  key={bond.spec.id}
                  bond={bond}
                  selected={selectedId === bondKey}
                  hovered={hoveredKey === bondKey}
                />
              );
            })}
          </g>
          <g className="molecule-atoms">
            {atoms.map((atom) => {
              const atomKey = `atom:${spec.id}:${atom.spec.id}`;

              return (
                <AtomGlyph
                  key={atom.spec.id}
                  atom={atom}
                  selected={selectedId === atomKey}
                  hovered={hoveredKey === atomKey}
                />
              );
            })}
          </g>
        </svg>
        {bonds
          .filter((bond) => Boolean(bond.spec.note || bond.spec.label))
          .map((bond) => {
            const bondKey = `bond:${spec.id}:${bond.spec.id}`;
            const hitWidth = Math.max(bond.clipped.length, 24);
            const label = bond.spec.label ?? bondOrderLabel(bond.spec.order);

            return (
              <button
                key={`hit-${bond.spec.id}`}
                type="button"
                className="molecule-hit molecule-bond-hit"
                aria-pressed={selectedId === bondKey}
                aria-label={`Selecionar ${label}`}
                style={{
                  left: `${(bond.mid[0] / width) * 100}%`,
                  top: `${(bond.mid[1] / height) * 100}%`,
                  width: `${(hitWidth / width) * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${bond.angle}rad)`,
                }}
                onPointerEnter={() => setHoveredKey(bondKey)}
                onPointerLeave={() =>
                  setHoveredKey((prev) => (prev === bondKey ? null : prev))
                }
                onClick={() => onSelect(bondKey)}
              />
            );
          })}
        {atoms
          .filter((atom) => atom.spec.highlight || Boolean(atom.spec.note))
          .map((atom) => {
            const atomKey = `atom:${spec.id}:${atom.spec.id}`;
            const hitW = Math.max(atom.box.halfW * 2 + 12, 28);
            const hitH = Math.max(atom.box.halfH * 2 + 12, 28);
            const name = atom.spec.symbol || "Carbono";

            return (
              <button
                key={`hit-${atom.spec.id}`}
                type="button"
                className="molecule-hit molecule-atom-hit"
                aria-pressed={selectedId === atomKey}
                aria-label={`Selecionar átomo ${name}`}
                style={{
                  left: `${(atom.x / width) * 100}%`,
                  top: `${(atom.y / height) * 100}%`,
                  width: `${(hitW / width) * 100}%`,
                  height: `${(hitH / height) * 100}%`,
                }}
                onPointerEnter={() => setHoveredKey(atomKey)}
                onPointerLeave={() =>
                  setHoveredKey((prev) => (prev === atomKey ? null : prev))
                }
                onClick={() => onSelect(atomKey)}
              />
            );
          })}
      </div>
      {canSelectSpecies && (
        <button
          type="button"
          className="molecule-species-btn"
          aria-pressed={speciesSelected}
          onClick={() => onSelect(speciesKey)}
        >
          {spec.label && <span className="molecule-species-name">{spec.label}</span>}
          {spec.formula && (
            <span className="molecule-species-formula">
              {renderFormulaHtml(spec.formula)}
            </span>
          )}
          {!hasMeta && <span className="molecule-species-name">Detalhes</span>}
        </button>
      )}
      {!canSelectSpecies && hasMeta && (
        <div className="molecule-species-meta">
          {spec.label && <span className="molecule-species-name">{spec.label}</span>}
          {spec.formula && (
            <span className="molecule-species-formula">
              {renderFormulaHtml(spec.formula)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function BondGlyph({
  bond,
  selected,
  hovered,
}: {
  bond: PositionedBond;
  selected: boolean;
  hovered: boolean;
}) {
  const { spec, clipped, segments, wedge, labelPos } = bond;
  const color = spec.tone ? toneColor(spec.tone) : undefined;
  const isDashedBond = spec.order === "dashed";

  return (
    <g
      className="molecule-bond"
      data-order={String(spec.order)}
      data-selected={selected ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
    >
      {(selected || hovered) && (
        <line
          className={
            selected
              ? "molecule-bond-select"
              : "molecule-bond-select molecule-bond-hover"
          }
          x1={clipped.x1}
          y1={clipped.y1}
          x2={clipped.x2}
          y2={clipped.y2}
        />
      )}
      {wedge && <polygon points={wedge} className="molecule-wedge" fill={color} />}
      {segments.map((segment) => {
        const lineClass = isDashedBond
          ? "molecule-bond-dashed"
          : segment.thin
            ? "molecule-bond-thin"
            : "molecule-bond-line";

        return (
          <line
            key={segment.id}
            x1={segment.x1}
            y1={segment.y1}
            x2={segment.x2}
            y2={segment.y2}
            className={lineClass}
            stroke={color}
            strokeDasharray={
              segment.dashed ? (isDashedBond ? "4 4" : "4 3") : undefined
            }
          />
        );
      })}
      {spec.label && labelPos && (
        <text
          className="molecule-bond-label"
          x={labelPos[0]}
          y={labelPos[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fill={color}
        >
          {spec.label}
        </text>
      )}
    </g>
  );
}

function AtomGlyph({
  atom,
  selected,
  hovered,
}: {
  atom: PositionedAtom;
  selected: boolean;
  hovered: boolean;
}) {
  const { spec, x, y, box, parts, lonePairs, chargePos, partialPos } = atom;
  const accentTone = spec.tone ?? "accent";
  const symbolColor = spec.tone
    ? toneColor(spec.tone)
    : spec.highlight
      ? toneColor(accentTone)
      : undefined;
  const wideHalo = box.halfW > 11.5;
  const haloW = box.halfW * 2 + 8;
  const haloH = box.halfH * 2 + 6;

  return (
    <g
      className="molecule-atom"
      data-highlight={spec.highlight ? "true" : undefined}
      data-selected={selected ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
    >
      {spec.highlight &&
        (wideHalo ? (
          <rect
            className="molecule-atom-highlight"
            x={x - haloW / 2}
            y={y - haloH / 2}
            width={haloW}
            height={haloH}
            rx={9}
            fill={toneSoft(accentTone)}
            stroke={toneColor(accentTone)}
          />
        ) : (
          <circle
            className="molecule-atom-highlight"
            cx={x}
            cy={y}
            r={14}
            fill={toneSoft(accentTone)}
            stroke={toneColor(accentTone)}
          />
        ))}
      {!selected &&
        hovered &&
        (wideHalo ? (
          <rect
            className="molecule-atom-hovered"
            x={x - (haloW + 3) / 2}
            y={y - (haloH + 3) / 2}
            width={haloW + 3}
            height={haloH + 3}
            rx={10}
          />
        ) : (
          <circle className="molecule-atom-hovered" cx={x} cy={y} r={15.5} />
        ))}
      {selected &&
        (wideHalo ? (
          <rect
            className="molecule-atom-selected"
            x={x - (haloW + 4) / 2}
            y={y - (haloH + 4) / 2}
            width={haloW + 4}
            height={haloH + 4}
            rx={10}
          />
        ) : (
          <circle className="molecule-atom-selected" cx={x} cy={y} r={16} />
        ))}
      {parts.length > 0 && (
        <text
          className="molecule-symbol"
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="central"
          fill={symbolColor}
        >
          {renderFormulaSpans(parts)}
        </text>
      )}
      {lonePairs.length > 0 && (
        <g className="molecule-lone-pairs" fill={symbolColor}>
          {lonePairs.map((pair) => (
            <g key={pair.id}>
              <circle cx={pair.dots[0].cx} cy={pair.dots[0].cy} r={1.85} />
              <circle cx={pair.dots[1].cx} cy={pair.dots[1].cy} r={1.85} />
            </g>
          ))}
        </g>
      )}
      {spec.charge && chargePos && (
        <text
          className="molecule-charge"
          x={chargePos[0]}
          y={chargePos[1]}
          textAnchor="start"
          dominantBaseline="central"
          fill={symbolColor}
        >
          {spec.charge}
        </text>
      )}
      {spec.partial && partialPos && (
        <text
          className="molecule-partial"
          x={partialPos[0]}
          y={partialPos[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fill={spec.tone ? toneColor(spec.tone) : undefined}
        >
          {spec.partial}
        </text>
      )}
    </g>
  );
}

function ReactionArrow({ arrow }: { arrow: ArrowSpec }) {
  const label = arrowLabel(arrow);

  return (
    <div
      className="molecule-arrow"
      data-arrow-kind={arrow.kind}
      role="img"
      aria-label={label}
    >
      {arrow.above && <span className="molecule-arrow-above">{arrow.above}</span>}
      <svg
        className="molecule-arrow-svg"
        viewBox="0 0 64 20"
        width="64"
        height="20"
        aria-hidden="true"
      >
        {arrow.kind === "equilibrium" && (
          <>
            <path d="M 6 7.5 L 58 7.5 L 50 3" />
            <path d="M 58 12.5 L 6 12.5 L 14 17" />
          </>
        )}
        {arrow.kind === "resonance" && (
          <>
            <line x1="8" y1="10" x2="56" y2="10" />
            <path d="M 14 5 L 5 10 L 14 15" />
            <path d="M 50 5 L 59 10 L 50 15" />
          </>
        )}
        {arrow.kind === "forward" && (
          <>
            <line x1="4" y1="10" x2="57" y2="10" />
            <path d="M 49 5 L 59 10 L 49 15" />
          </>
        )}
      </svg>
      {arrow.below && <span className="molecule-arrow-below">{arrow.below}</span>}
    </div>
  );
}

function renderFormulaSpans(parts: FormulaPart[]) {
  if (parts.length === 1 && !parts[0].sub) {
    return parts[0].text;
  }

  return parts.map((part, index) => {
    if (part.sub) {
      return (
        <tspan key={part.id} dy="3" fontSize="0.72em">
          {part.text}
        </tspan>
      );
    }

    const afterSub = index > 0 && parts[index - 1].sub;

    if (afterSub) {
      return (
        <tspan key={part.id} dy="-3">
          {part.text}
        </tspan>
      );
    }

    return <tspan key={part.id}>{part.text}</tspan>;
  });
}

function renderFormulaHtml(formula: string) {
  const parts = splitFormula(formula);

  if (parts.length === 0) {
    return formula;
  }

  return parts.map((part) =>
    part.sub ? (
      <sub key={part.id}>{part.text}</sub>
    ) : (
      <Fragment key={part.id}>{part.text}</Fragment>
    ),
  );
}

function resolveNote(spec: MoleculeSpec, selectedId: string | null): ReactNode {
  if (selectedId) {
    for (const species of spec.species) {
      if (selectedId === `species:${species.id}`) {
        const heading = species.label ?? species.formula ?? "Espécie química";
        const formulaSuffix =
          species.label && species.formula ? ` (${species.formula})` : "";
        const roleTag =
          species.role === "reactant"
            ? "Reagente"
            : species.role === "product"
              ? "Produto"
              : undefined;
        const detail = species.note ?? roleTag;

        return detail ? (
          <>
            <strong>
              {heading}
              {formulaSuffix}
            </strong>
            : {detail}
          </>
        ) : (
          <strong>
            {heading}
            {formulaSuffix}
          </strong>
        );
      }

      for (const atom of species.atoms) {
        if (selectedId !== `atom:${species.id}:${atom.id}`) {
          continue;
        }

        const base = atom.symbol || "Carbono";
        const charge = atom.charge ?? "";
        const partial = atom.partial ? ` (${atom.partial})` : "";
        const heading = `${base}${charge}${partial}`;
        const detail = atom.note ?? fallbackAtomDetail(atom);

        return detail ? (
          <>
            <strong>{heading}</strong>: {detail}
          </>
        ) : (
          <strong>{heading}</strong>
        );
      }

      for (const bond of species.bonds) {
        if (selectedId !== `bond:${species.id}:${bond.id}`) {
          continue;
        }

        const orderName = bondOrderLabel(bond.order);
        const heading = bond.label ?? orderName;
        const detail = bond.note ?? (bond.label ? orderName : undefined);

        return detail ? (
          <>
            <strong>{heading}</strong>: {detail}
          </>
        ) : (
          <strong>{heading}</strong>
        );
      }
    }
  }

  if (spec.species.length === 1 && spec.species[0].note) {
    return spec.species[0].note;
  }

  const interactive = spec.species.some(
    (species) =>
      Boolean(species.note) ||
      (spec.species.length > 1 && Boolean(species.label || species.formula)) ||
      species.atoms.some((atom) => atom.highlight || Boolean(atom.note)) ||
      species.bonds.some((bond) => Boolean(bond.note || bond.label)),
  );

  return interactive
    ? "Clique em um átomo destacado, ligação ou espécie para ver os detalhes."
    : undefined;
}

function fallbackAtomDetail(atom: MoleculeSpec["species"][number]["atoms"][number]) {
  const traits: string[] = [];

  if (atom.lonePairs === 1) {
    traits.push("1 par livre");
  } else if (atom.lonePairs > 1) {
    traits.push(`${atom.lonePairs} pares livres`);
  }

  if (atom.highlight) {
    traits.push("grupo funcional em destaque");
  }

  return traits.length > 0 ? traits.join(" · ") : undefined;
}

function bondOrderLabel(order: BondOrder): string {
  switch (order) {
    case 2:
      return "Ligação dupla";
    case 3:
      return "Ligação tripla";
    case "aromatic":
      return "Ligação aromática";
    case "dashed":
      return "Interação intermolecular";
    case "wedge":
      return "Ligação em cunha (saindo do plano)";
    case "hash":
      return "Ligação tracejada (entrando no plano)";
    default:
      return "Ligação simples";
  }
}

function arrowLabel(arrow: ArrowSpec): string {
  const kind =
    arrow.kind === "equilibrium"
      ? "Equilíbrio químico"
      : arrow.kind === "resonance"
        ? "Ressonância"
        : "Reação química";
  const conditions = [arrow.above, arrow.below].filter(Boolean).join(", ");

  return conditions ? `${kind} (${conditions})` : kind;
}

function hasNode(node: ReactNode): boolean {
  if (typeof node === "string") {
    return node.trim().length > 0;
  }

  return node !== undefined && node !== null && node !== false;
}
