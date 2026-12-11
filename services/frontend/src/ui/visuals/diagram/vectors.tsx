import type { CSSProperties } from "react";
import { useId, useState } from "react";
import { formatNumber, type Tone, toneColor, toneSoft } from "~/ui/visuals/shared";

export type VectorItem = {
  id: string;
  from: [number, number];
  to: [number, number];
  label: string;
  tone: Tone;
  note?: string;
};

export type VectorResult = {
  from: [number, number];
  to: [number, number];
  dx: number;
  dy: number;
  magnitude: number;
};

export type VectorsData = {
  xRange?: [number, number];
  yRange?: [number, number];
  xLabel?: string;
  yLabel?: string;
  resultant: boolean;
  vectors: VectorItem[];
};

export type ScaleStop = {
  id: string;
  at: number;
  label: string;
  note?: string;
  tone: Tone;
};

export type ScaleData = {
  min: number;
  max: number;
  unit?: string;
  stops: ScaleStop[];
};

export type PlacedScaleStop = {
  stop: ScaleStop;
  anchorX: number;
  pillX: number;
  pillY: number;
  pillWidth: number;
  tier: number;
};

export type ScaleLayout = {
  height: number;
  trackY: number;
  tierCount: number;
  stops: PlacedScaleStop[];
};

export type IntervalSign = "+" | "-" | "0";

export type IntervalSegment = {
  id: string;
  from: number | "-inf";
  to: number | "+inf";
  fromOpen: boolean;
  toOpen: boolean;
  sign?: IntervalSign;
  tone: Tone;
  note?: string;
};

export type IntervalPoint = {
  id: string;
  at: number;
  open: boolean;
  label?: string;
  tone: Tone;
  note?: string;
};

export type IntervalRow = {
  id: string;
  label: string;
  segments: IntervalSegment[];
  points: IntervalPoint[];
};

export type IntervalsData = {
  min: number;
  max: number;
  unit?: string;
  rows: IntervalRow[];
};

export type VectorArrowGeometry = {
  id: string;
  from: [number, number];
  to: [number, number];
  label: string;
  dashed?: boolean;
};

export type VectorPlotBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type VectorLabelPlacement = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type LabelBox = {
  x: number;
  y: number;
  hw: number;
  hh: number;
};

type LabelCandidate = {
  box: LabelBox;
  side: 1 | -1;
  ratio: number;
};

type LabelBounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

const tones: Tone[] = ["accent", "success", "warning", "danger", "area", "ink"];
const vectorLabelHeight = 20;
const vectorLabelRatios = [0.55, 0.45, 0.68] as const;
const vectorLabelSides = [1, -1] as const;
const maxTickSteps = 64;

export function resultantVector(
  vectors: ReadonlyArray<{ from?: [number, number]; to: [number, number] }>,
): VectorResult {
  let dx = 0;
  let dy = 0;

  for (const vector of vectors) {
    const origin = vector.from ?? [0, 0];

    dx += vector.to[0] - origin[0];
    dy += vector.to[1] - origin[1];
  }

  const cleanX = cleanZero(dx);
  const cleanY = cleanZero(dy);

  return {
    from: [0, 0],
    to: [cleanX, cleanY],
    dx: cleanX,
    dy: cleanY,
    magnitude: Math.hypot(cleanX, cleanY),
  };
}

export function placeVectorLabels(
  arrows: ReadonlyArray<VectorArrowGeometry>,
  plot: VectorPlotBox,
  axes?: { x: number; y: number },
): VectorLabelPlacement[] {
  const placed: LabelBox[] = [];

  return arrows.map((arrow, index) => {
    const chosen = pickArrowLabel(arrow, index, arrows, placed, plot, axes);

    placed.push(chosen);

    return {
      x: chosen.x,
      y: chosen.y,
      width: chosen.hw * 2,
      height: chosen.hh * 2,
    };
  });
}

export function VectorsDiagram({
  data,
  showResultant,
  selectedId,
  onSelect,
}: {
  data: VectorsData;
  showResultant: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const markerId = useId().replaceAll(":", "-");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const width = 560;
  const height = 320;
  const res = resultantVector(data.vectors);
  const resultOrigin = resultantStart(data.vectors);
  const resultEnd: [number, number] = [
    cleanZero(resultOrigin[0] + res.dx),
    cleanZero(resultOrigin[1] + res.dy),
  ];
  const bounds = vectorBounds(data, resultOrigin, resultEnd);
  const plot = fitPlot(bounds, width, height);
  const xTicks = buildTicks(bounds.xMin, bounds.xMax, 7);
  const yTicks = buildTicks(bounds.yMin, bounds.yMax, 6);
  const mapX = (x: number) =>
    plot.left + unitRatio(x, bounds.xMin, bounds.xMax) * plot.width;
  const mapY = (y: number) =>
    plot.top + plot.height - unitRatio(y, bounds.yMin, bounds.yMax) * plot.height;
  const axisX = clamp(mapX(0), plot.left, plot.left + plot.width);
  const axisY = clamp(mapY(0), plot.top, plot.top + plot.height);
  const crossAtZero =
    bounds.xMin <= 0 && bounds.xMax >= 0 && bounds.yMin <= 0 && bounds.yMax >= 0;
  const xLabelY = axisY <= plot.top + 8 ? axisY - 7 : axisY + 15;
  const yLabelX = axisX < plot.left + 26 ? plot.left - 7 : axisX - 7;
  const arrows = data.vectors.map((vector) => ({
    id: vector.id,
    from: [mapX(vector.from[0]), mapY(vector.from[1])] as [number, number],
    to: [mapX(vector.to[0]), mapY(vector.to[1])] as [number, number],
    label: vector.label,
    tone: vector.tone,
    dashed: false,
  }));

  if (showResultant && data.vectors.length >= 2) {
    arrows.push({
      id: "resultant",
      from: [mapX(resultOrigin[0]), mapY(resultOrigin[1])],
      to: [mapX(resultEnd[0]), mapY(resultEnd[1])],
      label: "Resultante",
      tone: "ink",
      dashed: true,
    });
  }

  const labelPlacements = placeVectorLabels(arrows, plot, {
    x: axisX,
    y: axisY,
  });

  return (
    <div className="diagram-vectors">
      <section
        className="diagram-vectors-stage"
        aria-label={
          data.xLabel || data.yLabel
            ? `Plano vetorial ${data.xLabel ?? "x"} por ${data.yLabel ?? "y"}`
            : "Diagrama de vetores"
        }
      >
        <svg
          className="diagram-vectors-svg"
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
        >
          <defs>
            {tones.map((tone) => (
              <marker
                key={tone}
                id={`${markerId}-${tone}`}
                viewBox="0 0 10 10"
                refX="3.2"
                refY="5"
                markerWidth="9"
                markerHeight="9"
                orient="auto"
                markerUnits="userSpaceOnUse"
              >
                <path d="M 1 1.5 L 9.2 5 L 1 8.5 L 2.8 5 z" fill={toneColor(tone)} />
              </marker>
            ))}
          </defs>
          <g className="diagram-cartesian-grid">
            {xTicks.map((tick) => {
              const x = mapX(tick);

              return (
                <line
                  key={`gx-${tick}`}
                  x1={x}
                  y1={plot.top}
                  x2={x}
                  y2={plot.top + plot.height}
                />
              );
            })}
            {yTicks.map((tick) => {
              const y = mapY(tick);

              return (
                <line
                  key={`gy-${tick}`}
                  x1={plot.left}
                  y1={y}
                  x2={plot.left + plot.width}
                  y2={y}
                />
              );
            })}
          </g>
          <g className="diagram-axes">
            <line x1={plot.left} y1={axisY} x2={plot.left + plot.width} y2={axisY} />
            <line x1={axisX} y1={plot.top} x2={axisX} y2={plot.top + plot.height} />
          </g>
          <g className="diagram-ticks">
            {xTicks.map((tick) => {
              if (crossAtZero && tick === 0) {
                return null;
              }

              return (
                <text key={`tx-${tick}`} x={mapX(tick)} y={xLabelY} textAnchor="middle">
                  {formatNumber(tick, 2)}
                </text>
              );
            })}
            {yTicks.map((tick) => {
              if (crossAtZero && tick === 0) {
                return null;
              }

              return (
                <text
                  key={`ty-${tick}`}
                  x={yLabelX}
                  y={mapY(tick) + 4}
                  textAnchor="end"
                >
                  {formatNumber(tick, 2)}
                </text>
              );
            })}
            {crossAtZero && (
              <text x={axisX - 6} y={axisY + 14} textAnchor="end">
                0
              </text>
            )}
          </g>
          {data.xLabel && (
            <text
              className="diagram-axis-name"
              x={plot.left + plot.width / 2}
              y={height - 8}
              textAnchor="middle"
            >
              {data.xLabel}
            </text>
          )}
          {data.yLabel && (
            <text
              className="diagram-axis-name"
              x={clamp(axisX, 36, width - 36)}
              y={plot.top - 12}
              textAnchor="middle"
            >
              {data.yLabel}
            </text>
          )}
          {arrows.map((arrow, index) => (
            <VectorArrow
              key={arrow.id}
              from={arrow.from}
              to={arrow.to}
              label={arrow.label}
              tone={arrow.tone}
              markerId={`${markerId}-${arrow.tone}`}
              selected={selectedId === arrow.id}
              hovered={hoveredId === arrow.id}
              resultant={arrow.id === "resultant"}
              dimmed={
                selectedId !== null && selectedId !== arrow.id && hoveredId !== arrow.id
              }
              dashed={arrow.dashed}
              labelPlacement={labelPlacements[index]}
            />
          ))}
        </svg>
        {arrows.map((arrow) => {
          const dx = arrow.to[0] - arrow.from[0];
          const dy = arrow.to[1] - arrow.from[1];
          const length = Math.hypot(dx, dy);
          const midX = (arrow.from[0] + arrow.to[0]) / 2;
          const midY = (arrow.from[1] + arrow.to[1]) / 2;
          const angle = Math.atan2(dy, dx);
          const hitStyle: CSSProperties =
            length < 2
              ? {
                  left: `${(arrow.from[0] / width) * 100}%`,
                  top: `${(arrow.from[1] / height) * 100}%`,
                  width: "1.75rem",
                  height: "1.75rem",
                  transform: "translate(-50%, -50%)",
                }
              : {
                  left: `${(midX / width) * 100}%`,
                  top: `${(midY / height) * 100}%`,
                  width: `${(Math.max(length, 28) / width) * 100}cqw`,
                  height: "1.25rem",
                  transform: `translate(-50%, -50%) rotate(${angle}rad)`,
                };

          return (
            <button
              key={arrow.id}
              type="button"
              className="diagram-vector-hit"
              aria-pressed={selectedId === arrow.id}
              aria-label={`Selecionar vetor ${arrow.label}`}
              style={hitStyle}
              onPointerEnter={() => setHoveredId(arrow.id)}
              onPointerLeave={() =>
                setHoveredId((prev) => (prev === arrow.id ? null : prev))
              }
              onClick={() => onSelect(arrow.id)}
              onFocus={() => onSelect(arrow.id)}
            />
          );
        })}
      </section>
      <div className="diagram-legend">
        {data.vectors.map((vector) => (
          <button
            key={vector.id}
            type="button"
            className="visual-chip diagram-legend-chip"
            aria-pressed={selectedId === vector.id}
            onPointerEnter={() => setHoveredId(vector.id)}
            onPointerLeave={() =>
              setHoveredId((prev) => (prev === vector.id ? null : prev))
            }
            onClick={() => onSelect(vector.id)}
            onFocus={() => onSelect(vector.id)}
          >
            <span
              className="diagram-swatch"
              style={{ "--diagram-tone": toneColor(vector.tone) } as CSSProperties}
              aria-hidden="true"
            />
            <span>{vector.label}</span>
          </button>
        ))}
        {showResultant && data.vectors.length >= 2 && (
          <button
            type="button"
            className="visual-chip diagram-legend-chip"
            aria-pressed={selectedId === "resultant"}
            onPointerEnter={() => setHoveredId("resultant")}
            onPointerLeave={() =>
              setHoveredId((prev) => (prev === "resultant" ? null : prev))
            }
            onClick={() => onSelect("resultant")}
            onFocus={() => onSelect("resultant")}
          >
            <span
              className="diagram-swatch diagram-swatch-dashed"
              style={{ "--diagram-tone": toneColor("ink") } as CSSProperties}
              aria-hidden="true"
            />
            <span>Resultante</span>
          </button>
        )}
      </div>
    </div>
  );
}

function VectorArrow({
  from,
  to,
  label,
  tone,
  markerId,
  selected,
  hovered,
  resultant,
  dimmed,
  dashed,
  labelPlacement,
}: {
  from: [number, number];
  to: [number, number];
  label: string;
  tone: Tone;
  markerId: string;
  selected: boolean;
  hovered: boolean;
  resultant: boolean;
  dimmed: boolean;
  dashed: boolean;
  labelPlacement: VectorLabelPlacement;
}) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  const color = toneColor(tone);
  const originStyle = resultant
    ? ({
        "--diagram-origin": `${from[0]}px ${from[1]}px`,
      } as CSSProperties)
    : undefined;

  if (length < 2) {
    return (
      <g
        className="diagram-vector"
        data-selected={selected ? "true" : undefined}
        data-hovered={hovered ? "true" : undefined}
        data-resultant={resultant ? "true" : undefined}
        data-dim={dimmed ? "true" : undefined}
        style={originStyle}
      >
        <circle
          cx={from[0]}
          cy={from[1]}
          r={selected ? "7" : hovered ? "6.2" : "5.5"}
          fill={toneSoft(tone)}
          stroke={color}
          strokeWidth={selected ? "2.5" : hovered ? "2.2" : "2"}
        />
        <VectorLabelPill label={label} color={color} placement={labelPlacement} />
      </g>
    );
  }

  const ux = dx / length;
  const uy = dy / length;
  const endX = to[0] - ux * 5.4;
  const endY = to[1] - uy * 5.4;

  return (
    <g
      className="diagram-vector"
      data-selected={selected ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
      data-resultant={resultant ? "true" : undefined}
      data-dim={dimmed ? "true" : undefined}
      style={originStyle}
    >
      {(selected || hovered) && (
        <line
          x1={from[0]}
          y1={from[1]}
          x2={endX}
          y2={endY}
          stroke={toneSoft(tone)}
          strokeWidth={selected ? "8" : "6.5"}
          strokeLinecap="round"
          data-halo="true"
        />
      )}
      <line
        x1={from[0]}
        y1={from[1]}
        x2={endX}
        y2={endY}
        stroke={color}
        strokeWidth={selected ? "3.2" : hovered ? "3" : dashed ? "2.6" : "2.4"}
        strokeDasharray={dashed ? "6 4" : undefined}
        strokeLinecap="round"
        markerEnd={`url(#${markerId})`}
      />
      <VectorLabelPill label={label} color={color} placement={labelPlacement} />
    </g>
  );
}

function VectorLabelPill({
  label,
  color,
  placement,
}: {
  label: string;
  color: string;
  placement: VectorLabelPlacement;
}) {
  return (
    <>
      <rect
        className="diagram-vector-pill"
        x={placement.x - placement.width / 2}
        y={placement.y - placement.height / 2}
        width={placement.width}
        height={placement.height}
        rx={4}
      />
      <text
        className="diagram-vector-label"
        x={placement.x}
        y={placement.y}
        textAnchor="middle"
        dominantBaseline="central"
        fill={color}
      >
        {label}
      </text>
    </>
  );
}

export function ScaleDiagram({
  data,
  selectedId,
  onSelect,
}: {
  data: ScaleData;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const width = 560;
  const trackLeft = 40;
  const trackRight = 520;
  const trackWidth = trackRight - trackLeft;
  const ticks = scaleTicks(data.min, data.max);
  const {
    height,
    trackY,
    stops: placed,
  } = placeScaleStops(data.stops, data.min, data.max, trackLeft, trackWidth, width);

  return (
    <section
      className="diagram-scale-wrap"
      style={{ aspectRatio: `${width} / ${height}` }}
      aria-label={data.unit ? `Escala em ${data.unit}` : "Escala graduada"}
    >
      <svg
        className="diagram-scale"
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
      >
        <line
          className="diagram-scale-track"
          x1={trackLeft}
          y1={trackY}
          x2={trackRight}
          y2={trackY}
        />
        {ticks.map((tick) => {
          const x = trackLeft + unitRatio(tick, data.min, data.max) * trackWidth;

          return (
            <g key={`tick-${tick}`} className="diagram-scale-tick">
              <line x1={x} y1={trackY - 5} x2={x} y2={trackY + 6} />
              <text x={x} y={trackY + 21} textAnchor="middle">
                {formatNumber(tick, 2)}
              </text>
            </g>
          );
        })}
        {data.unit && (
          <text
            className="diagram-scale-unit"
            x={trackRight}
            y={trackY + 46}
            textAnchor="end"
          >
            Unidade: {data.unit}
          </text>
        )}
        <g className="diagram-scale-stems">
          {placed.map(({ stop, anchorX, pillX, pillY }) => {
            const selected = selectedId === stop.id;
            const hovered = hoveredId === stop.id;
            const color = toneColor(stop.tone);
            const pillBottom = pillY + 13;
            const curve =
              `M ${anchorX} ${trackY} C ${anchorX} ${trackY - 16}, ` +
              `${pillX} ${pillBottom + 14}, ${pillX} ${pillBottom}`;
            const stemPath =
              Math.abs(pillX - anchorX) < 1
                ? `M ${anchorX} ${trackY} L ${anchorX} ${pillBottom}`
                : curve;

            return (
              <g
                key={`${stop.id}-stem`}
                className="diagram-scale-branch"
                data-selected={selected ? "true" : undefined}
                data-hovered={hovered ? "true" : undefined}
                style={{ "--diagram-tone": color } as CSSProperties}
              >
                <path d={stemPath} className="diagram-scale-stem" />
                <circle
                  cx={anchorX}
                  cy={trackY}
                  r={selected ? "6" : hovered ? "5.3" : "4.5"}
                  className="diagram-scale-dot"
                />
              </g>
            );
          })}
        </g>
        {placed.map(({ stop, pillX, pillY, pillWidth }) => {
          const selected = selectedId === stop.id;
          const hovered = hoveredId === stop.id;
          const tone = stop.tone;
          const color = toneColor(tone);

          return (
            <g
              key={stop.id}
              className="diagram-scale-stop"
              data-selected={selected ? "true" : undefined}
              data-hovered={hovered ? "true" : undefined}
              data-tier-y={pillY}
              style={
                {
                  "--diagram-tone": color,
                  "--diagram-tone-soft": toneSoft(tone),
                } as CSSProperties
              }
            >
              <rect
                className="diagram-scale-pill"
                x={pillX - pillWidth / 2}
                y={pillY - 13}
                width={pillWidth}
                height="26"
                rx="5"
              />
              <text x={pillX} y={pillY + 4} textAnchor="middle">
                {stop.label}
              </text>
            </g>
          );
        })}
      </svg>
      {placed.map(({ stop, pillX, pillY, pillWidth }) => {
        const selected = selectedId === stop.id;
        const unit = data.unit ? ` ${data.unit}` : "";
        const label = `${stop.label}, ${formatNumber(stop.at)}${unit}`;

        return (
          <button
            key={stop.id}
            type="button"
            className="diagram-scale-hit"
            aria-pressed={selected}
            aria-label={label}
            style={{
              left: `${((pillX - pillWidth / 2) / width) * 100}%`,
              top: `${((pillY - 13) / height) * 100}%`,
              width: `${(pillWidth / width) * 100}%`,
              height: `${(26 / height) * 100}%`,
            }}
            onPointerEnter={() => setHoveredId(stop.id)}
            onPointerLeave={() =>
              setHoveredId((prev) => (prev === stop.id ? null : prev))
            }
            onClick={() => onSelect(stop.id)}
            onFocus={() => onSelect(stop.id)}
          />
        );
      })}
    </section>
  );
}

export function formatIntervalRange(seg: IntervalSegment, unit?: string): string {
  const suffix = unit ? ` ${unit}` : "";
  const left = seg.from === "-inf" || seg.fromOpen ? "(" : "[";
  const right = seg.to === "+inf" || seg.toOpen ? ")" : "]";
  const start = seg.from === "-inf" ? "−∞" : `${formatNumber(seg.from)}${suffix}`;
  const end = seg.to === "+inf" ? "+∞" : `${formatNumber(seg.to)}${suffix}`;

  return `${left}${start}, ${end}${right}`;
}

export function formatIntervalSign(sign: IntervalSign): string {
  if (sign === "-") {
    return "−";
  }

  return sign;
}

export function IntervalsDiagram({
  data,
  selectedId,
  onSelect,
}: {
  data: IntervalsData;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const width = 640;
  const maxLabel = Math.max(0, ...data.rows.map((row) => row.label.length));
  const labelCol = maxLabel > 0 ? clamp(maxLabel * 7.4 + 22, 86, 176) : 20;
  const trackLeft = labelCol + 20;
  const trackRight = width - 26;
  const trackWidth = trackRight - trackLeft;
  const topPad = 32;
  const rowStep = 60;
  const lastRowY = topPad + (data.rows.length - 1) * rowStep;
  const axisY = lastRowY + 38;
  const height = axisY + (data.unit ? 34 : 18);
  const mapX = (value: number) =>
    trackLeft + unitRatio(value, data.min, data.max) * trackWidth;
  const criticals = collectCriticals(data);
  const tickValues = criticals.length > 0 ? criticals : scaleTicks(data.min, data.max);
  const visibleTicks = spreadTicks(tickValues, mapX, 24);
  const segmentHits: Array<{
    id: string;
    label: string;
    x1: number;
    x2: number;
    rowY: number;
  }> = [];
  const pointHits: Array<{ id: string; label: string; px: number; rowY: number }> = [];

  for (const [rowIndex, row] of data.rows.entries()) {
    const rowY = topPad + rowIndex * rowStep;

    for (const seg of row.segments) {
      const bounds = segmentPixelBounds(seg, mapX, trackLeft, trackRight);

      if (!bounds) {
        continue;
      }

      const rangeText = formatIntervalRange(seg, data.unit);
      const signSuffix = seg.sign ? `, sinal ${formatIntervalSign(seg.sign)}` : "";
      const prefix = row.label ? `${row.label}, ` : "";

      segmentHits.push({
        id: seg.id,
        label: `${prefix}intervalo ${rangeText}${signSuffix}`,
        x1: bounds.x1,
        x2: bounds.x2,
        rowY,
      });
    }

    for (const pt of row.points) {
      if (!inRange(pt.at, data.min, data.max)) {
        continue;
      }

      const unit = data.unit ? ` ${data.unit}` : "";
      const prefix = row.label ? `${row.label}, ` : "";
      const state = pt.open ? "ponto aberto" : "ponto fechado";
      const name = pt.label
        ? `${pt.label} (${formatNumber(pt.at)}${unit})`
        : `${formatNumber(pt.at)}${unit}`;

      pointHits.push({
        id: pt.id,
        label: `${prefix}${name}, ${state}`,
        px: mapX(pt.at),
        rowY,
      });
    }
  }

  return (
    <section
      className="diagram-intervals-wrap"
      style={{ aspectRatio: `${width} / ${height}` }}
      aria-label={
        data.unit
          ? `Quadro de intervalos em ${data.unit}`
          : "Reta real e quadro de sinais"
      }
    >
      <svg
        className="diagram-intervals"
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
      >
        <g className="diagram-intervals-guides">
          {criticals.map((value) => {
            const x = mapX(value);

            return (
              <line
                key={`cg-${value}`}
                x1={x}
                y1={topPad - 18}
                x2={x}
                y2={axisY - 12}
                strokeDasharray="4 3"
                className="diagram-intervals-guide"
              />
            );
          })}
        </g>
        {data.rows.map((row, rowIndex) => {
          const rowY = topPad + rowIndex * rowStep;

          return (
            <g key={row.id} className="diagram-intervals-row">
              {row.label && (
                <text
                  x={labelCol}
                  y={rowY}
                  textAnchor="end"
                  dominantBaseline="central"
                  className="diagram-intervals-row-label"
                >
                  {row.label}
                </text>
              )}
              <line
                x1={trackLeft}
                y1={rowY}
                x2={trackRight}
                y2={rowY}
                className="diagram-intervals-track"
              />
              {row.segments.map((seg) => (
                <IntervalSegmentShape
                  key={seg.id}
                  seg={seg}
                  rowPoints={row.points}
                  rowY={rowY}
                  min={data.min}
                  max={data.max}
                  trackLeft={trackLeft}
                  trackRight={trackRight}
                  mapX={mapX}
                  selected={selectedId === seg.id}
                  hovered={hoveredId === seg.id}
                />
              ))}
              {row.points
                .filter((pt) => inRange(pt.at, data.min, data.max))
                .map((pt) => (
                  <IntervalPointShape
                    key={pt.id}
                    point={pt}
                    px={mapX(pt.at)}
                    rowY={rowY}
                    selected={selectedId === pt.id}
                    hovered={hoveredId === pt.id}
                  />
                ))}
            </g>
          );
        })}
        <g className="diagram-intervals-ticks">
          {visibleTicks.map((tick) => (
            <text
              key={`it-${tick.value}`}
              x={tick.x}
              y={axisY}
              textAnchor="middle"
              className="diagram-intervals-tick"
            >
              {formatNumber(tick.value, 2)}
            </text>
          ))}
        </g>
        {data.unit && (
          <text
            className="diagram-scale-unit"
            x={trackRight}
            y={axisY + 22}
            textAnchor="end"
          >
            Unidade: {data.unit}
          </text>
        )}
      </svg>
      {segmentHits.map((hit) => (
        <button
          key={hit.id}
          type="button"
          className="diagram-intervals-hit"
          aria-pressed={selectedId === hit.id}
          aria-label={hit.label}
          style={{
            left: `${(hit.x1 / width) * 100}%`,
            top: `${((hit.rowY - 11) / height) * 100}%`,
            width: `${((hit.x2 - hit.x1) / width) * 100}%`,
            height: `${(22 / height) * 100}%`,
          }}
          onPointerEnter={() => setHoveredId(hit.id)}
          onPointerLeave={() => setHoveredId((prev) => (prev === hit.id ? null : prev))}
          onClick={() => onSelect(hit.id)}
          onFocus={() => onSelect(hit.id)}
        />
      ))}
      {pointHits.map((hit) => (
        <button
          key={hit.id}
          type="button"
          className="diagram-intervals-hit diagram-intervals-point-hit"
          aria-pressed={selectedId === hit.id}
          aria-label={hit.label}
          style={{
            left: `${((hit.px - 12) / width) * 100}%`,
            top: `${((hit.rowY - 12) / height) * 100}%`,
            width: `${(24 / width) * 100}%`,
            height: `${(24 / height) * 100}%`,
          }}
          onPointerEnter={() => setHoveredId(hit.id)}
          onPointerLeave={() => setHoveredId((prev) => (prev === hit.id ? null : prev))}
          onClick={() => onSelect(hit.id)}
          onFocus={() => onSelect(hit.id)}
        />
      ))}
    </section>
  );
}

function IntervalSegmentShape({
  seg,
  rowPoints,
  rowY,
  min,
  max,
  trackLeft,
  trackRight,
  mapX,
  selected,
  hovered,
}: {
  seg: IntervalSegment;
  rowPoints: IntervalPoint[];
  rowY: number;
  min: number;
  max: number;
  trackLeft: number;
  trackRight: number;
  mapX: (value: number) => number;
  selected: boolean;
  hovered: boolean;
}) {
  const bounds = segmentPixelBounds(seg, mapX, trackLeft, trackRight);

  if (!bounds) {
    return null;
  }

  const { x1, x2, isNegInf, isPosInf } = bounds;
  const color = toneColor(seg.tone);
  const soft = toneSoft(seg.tone);
  const active = selected || hovered;
  const pillHeight = active ? 14 : 12;
  const pillY = rowY - (active ? 7 : 6);
  const lineStart = isNegInf ? x1 + 6 : x1;
  const lineEnd = isPosInf ? x2 - 6 : x2;
  const signX = ((isNegInf ? x1 + 10 : x1) + (isPosInf ? x2 - 10 : x2)) / 2;
  const showFromCap =
    typeof seg.from === "number" &&
    inRange(seg.from, min, max) &&
    !hasPointAt(rowPoints, seg.from);
  const showToCap =
    typeof seg.to === "number" &&
    inRange(seg.to, min, max) &&
    !hasPointAt(rowPoints, seg.to);

  return (
    <g
      className="diagram-intervals-segment"
      data-selected={selected ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
      data-sign={seg.sign}
    >
      <rect
        className="diagram-intervals-pill"
        x={x1}
        y={pillY}
        width={x2 - x1}
        height={pillHeight}
        rx={6}
        fill={selected ? "var(--choice)" : hovered ? "var(--overlay)" : soft}
        stroke={
          selected ? "var(--choice-line)" : hovered ? "var(--control-line)" : undefined
        }
        strokeWidth={selected ? 1.5 : hovered ? 1.2 : undefined}
      />
      <line
        x1={lineStart}
        y1={rowY}
        x2={lineEnd}
        y2={rowY}
        stroke={color}
        strokeWidth={selected ? 4.5 : hovered ? 4 : 3.5}
      />
      {isNegInf && (
        <path
          className="diagram-intervals-arrow"
          data-dir="left"
          d={`M ${x1 + 9} ${rowY - 5} L ${x1 - 1} ${rowY} L ${x1 + 9} ${rowY + 5} Z`}
          fill={color}
        />
      )}
      {isPosInf && (
        <path
          className="diagram-intervals-arrow"
          data-dir="right"
          d={`M ${x2 - 9} ${rowY - 5} L ${x2 + 1} ${rowY} L ${x2 - 9} ${rowY + 5} Z`}
          fill={color}
        />
      )}
      {seg.sign && (
        <text
          x={signX}
          y={rowY - 14}
          textAnchor="middle"
          fill={color}
          className="diagram-intervals-sign"
        >
          {formatIntervalSign(seg.sign)}
        </text>
      )}
      {showFromCap && typeof seg.from === "number" && (
        <circle
          cx={mapX(seg.from)}
          cy={rowY}
          r={5}
          fill={seg.fromOpen ? "var(--surface)" : color}
          stroke={seg.fromOpen ? color : "var(--surface)"}
          strokeWidth={seg.fromOpen ? 2.5 : 2}
          data-open={seg.fromOpen ? "true" : "false"}
        />
      )}
      {showToCap && typeof seg.to === "number" && (
        <circle
          cx={mapX(seg.to)}
          cy={rowY}
          r={5}
          fill={seg.toOpen ? "var(--surface)" : color}
          stroke={seg.toOpen ? color : "var(--surface)"}
          strokeWidth={seg.toOpen ? 2.5 : 2}
          data-open={seg.toOpen ? "true" : "false"}
        />
      )}
    </g>
  );
}

function IntervalPointShape({
  point,
  px,
  rowY,
  selected,
  hovered,
}: {
  point: IntervalPoint;
  px: number;
  rowY: number;
  selected: boolean;
  hovered: boolean;
}) {
  const color = toneColor(point.tone);

  return (
    <g
      className="diagram-intervals-point"
      data-open={point.open ? "true" : "false"}
      data-selected={selected ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
    >
      {(selected || hovered) && (
        <circle
          cx={px}
          cy={rowY}
          r={selected ? 9.5 : 8.5}
          className={
            selected
              ? "diagram-intervals-ring"
              : "diagram-intervals-ring diagram-intervals-ring-hover"
          }
        />
      )}
      <circle
        className="diagram-intervals-dot"
        cx={px}
        cy={rowY}
        r={selected ? 6.5 : hovered ? 6 : 5.5}
        fill={point.open ? "var(--surface)" : color}
        stroke={point.open ? color : "var(--surface)"}
        strokeWidth={point.open ? 2.5 : 2}
        data-open={point.open ? "true" : "false"}
      />
      {point.label && (
        <text
          x={px}
          y={rowY + 19}
          textAnchor="middle"
          className="diagram-intervals-pt-label"
        >
          {point.label}
        </text>
      )}
    </g>
  );
}

function segmentPixelBounds(
  seg: IntervalSegment,
  mapX: (value: number) => number,
  trackLeft: number,
  trackRight: number,
) {
  const isNegInf = seg.from === "-inf";
  const isPosInf = seg.to === "+inf";
  const rawX1 = seg.from === "-inf" ? trackLeft : mapX(seg.from);
  const rawX2 = seg.to === "+inf" ? trackRight : mapX(seg.to);
  const x1 = clamp(rawX1, trackLeft, trackRight);
  const x2 = clamp(rawX2, trackLeft, trackRight);

  if (x2 - x1 < 0.5) {
    return null;
  }

  return { x1, x2, isNegInf, isPosInf };
}

function collectCriticals(data: IntervalsData): number[] {
  const raw: number[] = [];

  for (const row of data.rows) {
    for (const seg of row.segments) {
      if (typeof seg.from === "number" && inRange(seg.from, data.min, data.max)) {
        raw.push(seg.from);
      }

      if (typeof seg.to === "number" && inRange(seg.to, data.min, data.max)) {
        raw.push(seg.to);
      }
    }

    for (const pt of row.points) {
      if (inRange(pt.at, data.min, data.max)) {
        raw.push(pt.at);
      }
    }
  }

  raw.sort((a, b) => a - b);

  const unique: number[] = [];

  for (const value of raw) {
    const prev = unique[unique.length - 1];

    if (prev === undefined || Math.abs(value - prev) > 1e-9) {
      unique.push(cleanZero(value));
    }
  }

  return unique;
}

function spreadTicks(
  values: number[],
  mapX: (value: number) => number,
  minGap: number,
): Array<{ value: number; x: number }> {
  const placed: Array<{ value: number; x: number }> = [];

  for (const value of values) {
    const x = mapX(value);
    const prev = placed[placed.length - 1];

    if (!prev || x - prev.x >= minGap) {
      placed.push({ value, x });
    }
  }

  return placed;
}

function hasPointAt(points: IntervalPoint[], value: number): boolean {
  return points.some((pt) => Math.abs(pt.at - value) < 1e-9);
}

function inRange(value: number, min: number, max: number): boolean {
  return value >= min - 1e-9 && value <= max + 1e-9;
}

export function placeScaleStops(
  stops: ScaleStop[],
  min: number,
  max: number,
  trackLeft: number,
  trackWidth: number,
  width = 560,
): ScaleLayout {
  const tierStep = 38;
  const minTiers = 3;
  const pillGap = 10;
  const tiers: Array<Array<[number, number]>> = [];
  const sorted = [...stops].sort((a, b) => a.at - b.at);
  const assigned = sorted.map((stop) => {
    const ratio = clamp(unitRatio(stop.at, min, max), 0, 1);
    const anchorX = trackLeft + ratio * trackWidth;
    const pillWidth = Math.min(
      width - 20,
      Math.max(52, Math.ceil(estimateScaleTextWidth(stop.label) + 22)),
    );
    const pillX = clamp(anchorX, 10 + pillWidth / 2, width - 10 - pillWidth / 2);
    const leftEdge = pillX - pillWidth / 2;
    const rightEdge = pillX + pillWidth / 2;
    let tier = tiers.findIndex((intervals) =>
      intervals.every(
        ([left, right]) => rightEdge + pillGap <= left || leftEdge >= right + pillGap,
      ),
    );

    if (tier === -1) {
      tier = tiers.length;
      tiers.push([]);
    }

    tiers[tier].push([leftEdge, rightEdge]);

    return {
      stop,
      anchorX,
      pillX,
      pillWidth,
      tier,
    };
  });
  const tierCount = Math.max(minTiers, tiers.length);
  const extraTiers = tierCount - minTiers;
  const trackY = 148 + extraTiers * tierStep;
  const height = 224 + extraTiers * tierStep;

  return {
    height,
    trackY,
    tierCount,
    stops: assigned.map((entry) => ({
      ...entry,
      pillY: trackY - 44 - entry.tier * tierStep,
    })),
  };
}

function estimateScaleTextWidth(label: string): number {
  let total = 0;

  for (const ch of label) {
    if (ch === " ") {
      total += 3.6;
    } else if ("ilI1.,:;!|()tfrj·".includes(ch)) {
      total += 4.6;
    } else if ("MWmwOQGDA–—".includes(ch)) {
      total += 9.2;
    } else {
      total += 7.4;
    }
  }

  return Math.max(total, label.length * 7.2);
}

function pickArrowLabel(
  arrow: VectorArrowGeometry,
  index: number,
  arrows: ReadonlyArray<VectorArrowGeometry>,
  placed: ReadonlyArray<LabelBox>,
  plot: VectorPlotBox,
  axes?: { x: number; y: number },
): LabelBox {
  const hw = labelPillWidth(arrow.label) / 2;
  const hh = vectorLabelHeight / 2;
  const bounds = labelBounds(plot, hw);
  const candidates = buildArrowCandidates(arrow, hw, hh, bounds);
  let best = candidates[0];
  let bestScore = -Infinity;

  for (const candidate of candidates) {
    const score = scoreLabelCandidate(candidate, index, arrows, placed, plot, axes);

    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }

  return best.box;
}

function labelBounds(plot: VectorPlotBox, hw: number): LabelBounds {
  const rawMinX = Math.max(plot.left + 16, plot.left - 24 + hw);
  const rawMaxX = Math.min(
    plot.left + plot.width - 16,
    plot.left + plot.width + 20 - hw,
  );
  const midX = plot.left + plot.width / 2;
  const rawMinY = plot.top + 12;
  const rawMaxY = plot.top + plot.height - 12;
  const midY = plot.top + plot.height / 2;

  return {
    minX: rawMinX <= rawMaxX ? rawMinX : midX,
    maxX: rawMinX <= rawMaxX ? rawMaxX : midX,
    minY: rawMinY <= rawMaxY ? rawMinY : midY,
    maxY: rawMinY <= rawMaxY ? rawMaxY : midY,
  };
}

function buildArrowCandidates(
  arrow: VectorArrowGeometry,
  hw: number,
  hh: number,
  bounds: LabelBounds,
): LabelCandidate[] {
  const dx = arrow.to[0] - arrow.from[0];
  const dy = arrow.to[1] - arrow.from[1];
  const length = Math.hypot(dx, dy);

  if (length < 2) {
    return buildPointCandidates(arrow.from, hw, hh, bounds);
  }

  const [nx, ny] = naturalNormal(dx / length, dy / length);
  const projectedHalf = Math.abs(nx) * hw + Math.abs(ny) * hh;
  const primaryOffset = Math.max(17, Math.ceil(projectedHalf + 4));
  const offsets = primaryOffset > 17 ? [primaryOffset, 17] : [17];

  for (const offset of offsets) {
    const valid = collectShaftCandidates(
      arrow.from,
      dx,
      dy,
      nx,
      ny,
      offset,
      hw,
      hh,
      bounds,
    );

    if (valid.length > 0) {
      return valid;
    }
  }

  const fallbackX = clamp(
    arrow.from[0] + dx * 0.55 + nx * 17,
    bounds.minX,
    bounds.maxX,
  );
  const fallbackY = clamp(
    arrow.from[1] + dy * 0.55 + ny * 17,
    bounds.minY,
    bounds.maxY,
  );

  return [{ box: { x: fallbackX, y: fallbackY, hw, hh }, side: 1, ratio: 0.55 }];
}

function collectShaftCandidates(
  from: [number, number],
  dx: number,
  dy: number,
  nx: number,
  ny: number,
  offset: number,
  hw: number,
  hh: number,
  bounds: LabelBounds,
): LabelCandidate[] {
  const valid: LabelCandidate[] = [];

  for (const ratio of vectorLabelRatios) {
    for (const side of vectorLabelSides) {
      const x = from[0] + dx * ratio + nx * side * offset;
      const y = from[1] + dy * ratio + ny * side * offset;

      if (inBounds(x, y, bounds)) {
        valid.push({ box: { x, y, hw, hh }, side, ratio });
      }
    }
  }

  return valid;
}

function buildPointCandidates(
  origin: [number, number],
  hw: number,
  hh: number,
  bounds: LabelBounds,
): LabelCandidate[] {
  const dx = hw + 10;
  const dy = hh + 8;
  const offsets: Array<[number, number, 1 | -1]> = [
    [dx, -dy, 1],
    [-dx, -dy, 1],
    [dx, dy, -1],
    [-dx, dy, -1],
  ];
  const valid: LabelCandidate[] = [];

  for (const [ox, oy, side] of offsets) {
    const x = origin[0] + ox;
    const y = origin[1] + oy;

    if (inBounds(x, y, bounds)) {
      valid.push({ box: { x, y, hw, hh }, side, ratio: 0.55 });
    }
  }

  if (valid.length > 0) {
    return valid;
  }

  return [
    {
      box: {
        x: clamp(origin[0] + dx, bounds.minX, bounds.maxX),
        y: clamp(origin[1] - dy, bounds.minY, bounds.maxY),
        hw,
        hh,
      },
      side: 1,
      ratio: 0.55,
    },
  ];
}

function scoreLabelCandidate(
  candidate: LabelCandidate,
  index: number,
  arrows: ReadonlyArray<VectorArrowGeometry>,
  placed: ReadonlyArray<LabelBox>,
  plot: VectorPlotBox,
  axes?: { x: number; y: number },
): number {
  let primaryClearance = Infinity;

  for (let otherIndex = 0; otherIndex < arrows.length; otherIndex += 1) {
    if (otherIndex === index) {
      continue;
    }

    const other = arrows[otherIndex];
    const dist = boxToSegmentClearance(
      candidate.box,
      other.from[0],
      other.from[1],
      other.to[0],
      other.to[1],
    );

    if (dist < primaryClearance) {
      primaryClearance = dist;
    }
  }

  for (const placedBox of placed) {
    const dist = boxToBoxClearance(candidate.box, placedBox);

    if (dist < primaryClearance) {
      primaryClearance = dist;
    }
  }

  let axisClearance = 14;

  if (axes) {
    const xAxisDist = boxToSegmentClearance(
      candidate.box,
      plot.left,
      axes.y,
      plot.left + plot.width,
      axes.y,
    );
    const yAxisDist = boxToSegmentClearance(
      candidate.box,
      axes.x,
      plot.top,
      axes.x,
      plot.top + plot.height,
    );

    axisClearance = Math.min(xAxisDist, yAxisDist);
  }

  const cappedPrimary = Math.min(primaryClearance, 26);
  const cappedAxis = Math.min(axisClearance, 14);
  const sideBonus = candidate.side === 1 ? 1.5 : 0;
  const ratioBonus =
    candidate.ratio === 0.55 ? 0.9 : candidate.ratio === 0.45 ? 0.3 : 0;

  return cappedPrimary * 4 + cappedAxis * 0.6 + sideBonus + ratioBonus;
}

function naturalNormal(ux: number, uy: number): [number, number] {
  let nx = -uy;
  let ny = ux;

  if (ny > 0.15 || (Math.abs(ny) <= 0.15 && nx < 0)) {
    nx = -nx;
    ny = -ny;
  }

  return [nx, ny];
}

function labelPillWidth(label: string): number {
  return Math.max(26, Math.ceil(label.length * 7.2 + 12));
}

function inBounds(x: number, y: number, bounds: LabelBounds): boolean {
  return x >= bounds.minX && x <= bounds.maxX && y >= bounds.minY && y <= bounds.maxY;
}

function boxToSegmentClearance(
  box: LabelBox,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  if (segmentIntersectsBox(ax, ay, bx, by, box)) {
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);

    if (len < 1e-9) {
      return Math.max(Math.abs(ax - box.x) - box.hw, Math.abs(ay - box.y) - box.hh);
    }

    const nx = -dy / len;
    const ny = dx / len;
    const halfExtent = Math.abs(nx) * box.hw + Math.abs(ny) * box.hh;
    const perp = Math.abs((box.x - ax) * nx + (box.y - ay) * ny);

    return Math.min(0, perp - halfExtent);
  }

  const minX = box.x - box.hw;
  const maxX = box.x + box.hw;
  const minY = box.y - box.hh;
  const maxY = box.y + box.hh;

  return Math.min(
    pointToBoxDistance(ax, ay, box),
    pointToBoxDistance(bx, by, box),
    pointToSegmentDistance(minX, minY, ax, ay, bx, by),
    pointToSegmentDistance(maxX, minY, ax, ay, bx, by),
    pointToSegmentDistance(minX, maxY, ax, ay, bx, by),
    pointToSegmentDistance(maxX, maxY, ax, ay, bx, by),
  );
}

function segmentIntersectsBox(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  box: LabelBox,
): boolean {
  const minX = box.x - box.hw;
  const maxX = box.x + box.hw;
  const minY = box.y - box.hh;
  const maxY = box.y + box.hh;
  const dx = bx - ax;
  const dy = by - ay;
  let t0 = 0;
  let t1 = 1;
  const checks: Array<[number, number]> = [
    [-dx, ax - minX],
    [dx, maxX - ax],
    [-dy, ay - minY],
    [dy, maxY - ay],
  ];

  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-9) {
      if (q < 0) {
        return false;
      }

      continue;
    }

    const r = q / p;

    if (p < 0) {
      if (r > t1) {
        return false;
      }

      if (r > t0) {
        t0 = r;
      }
    } else {
      if (r < t0) {
        return false;
      }

      if (r < t1) {
        t1 = r;
      }
    }
  }

  return t0 <= t1;
}

function pointToBoxDistance(px: number, py: number, box: LabelBox): number {
  const dx = Math.max(Math.abs(px - box.x) - box.hw, 0);
  const dy = Math.max(Math.abs(py - box.y) - box.hh, 0);

  return Math.hypot(dx, dy);
}

function pointToSegmentDistance(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;

  if (lenSq < 1e-9) {
    return Math.hypot(px - ax, py - ay);
  }

  const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);

  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
}

function boxToBoxClearance(a: LabelBox, b: LabelBox): number {
  const dx = Math.abs(a.x - b.x) - (a.hw + b.hw);
  const dy = Math.abs(a.y - b.y) - (a.hh + b.hh);

  if (dx > 0 || dy > 0) {
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  }

  return Math.max(dx, dy);
}

function resultantStart(vectors: VectorItem[]): [number, number] {
  if (vectors.length === 0) {
    return [0, 0];
  }

  const first = vectors[0].from;
  const sameOrigin = vectors.every(
    (vector) => vector.from[0] === first[0] && vector.from[1] === first[1],
  );

  if (sameOrigin) {
    return first;
  }

  const chained = vectors.every((vector, index) => {
    if (index === 0) {
      return true;
    }

    const prev = vectors[index - 1];

    return vector.from[0] === prev.to[0] && vector.from[1] === prev.to[1];
  });

  return chained ? first : [0, 0];
}

function vectorBounds(
  data: VectorsData,
  resultOrigin: [number, number],
  resultEnd: [number, number],
) {
  const xs = [0];
  const ys = [0];

  for (const vector of data.vectors) {
    xs.push(vector.from[0], vector.to[0]);
    ys.push(vector.from[1], vector.to[1]);
  }

  if (data.vectors.length >= 2) {
    xs.push(resultOrigin[0], resultEnd[0]);
    ys.push(resultOrigin[1], resultEnd[1]);
  }

  const [xMin, xMax] = data.xRange ?? autoRange(xs);
  const [yMin, yMax] = data.yRange ?? autoRange(ys);

  return { xMin, xMax, yMin, yMax };
}

function autoRange(values: number[]): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;

  if (!Number.isFinite(span)) {
    return [cleanZero(min), cleanZero(max)];
  }

  const pad = span > 0 ? Math.max(0.5, span * 0.18) : 2;
  const step = niceStep((span + pad * 2) / 5);
  const lo = Math.floor((min - pad) / step) * step;
  const hi = Math.ceil((max + pad) / step) * step;

  return lo === hi ? [lo - 1, hi + 1] : [cleanZero(lo), cleanZero(hi)];
}

function fitPlot(
  bounds: { xMin: number; xMax: number; yMin: number; yMax: number },
  width: number,
  height: number,
) {
  const maxLeft = 52;
  const maxTop = 30;
  const right = 24;
  const bottom = 44;
  const maxW = width - maxLeft - right;
  const maxH = height - maxTop - bottom;
  const spanX = bounds.xMax - bounds.xMin;
  const spanY = bounds.yMax - bounds.yMin;

  if (!Number.isFinite(spanX) || !Number.isFinite(spanY) || spanX <= 0 || spanY <= 0) {
    return { left: maxLeft, top: maxTop, width: maxW, height: maxH };
  }

  const pxPerX = maxW / spanX;
  const pxPerY = maxH / spanY;
  const ratio = Math.max(pxPerX / pxPerY, pxPerY / pxPerX);

  if (!Number.isFinite(ratio) || ratio > 4) {
    return { left: maxLeft, top: maxTop, width: maxW, height: maxH };
  }

  const scale = Math.min(pxPerX, pxPerY);
  const actualW = spanX * scale;
  const actualH = spanY * scale;

  return {
    left: maxLeft + (maxW - actualW) / 2,
    top: maxTop + (maxH - actualH) / 2,
    width: actualW,
    height: actualH,
  };
}

export function buildTicks(min: number, max: number, targetCount: number): number[] {
  const span = max - min;

  if (!Number.isFinite(span) || span <= 0) {
    return Number.isFinite(min) ? [cleanZero(min)] : [];
  }

  const step = niceStep(span / Math.max(2, targetCount - 1));

  if (!Number.isFinite(step) || step <= 0) {
    return [cleanZero(min)];
  }

  const start = Math.ceil(min / step - 1e-9) * step;

  if (!Number.isFinite(start)) {
    return [cleanZero(min)];
  }

  const limit = max + step * 1e-6;
  const ticks: number[] = [];
  let value = start;

  for (let count = 0; count < maxTickSteps && value <= limit; count += 1) {
    const clean = cleanZero(Number(value.toFixed(6)));

    if (clean >= min - 1e-9 && clean <= max + 1e-9) {
      ticks.push(clean);
    }

    const next = value + step;

    if (!Number.isFinite(next) || next <= value) {
      break;
    }

    value = next;
  }

  return ticks;
}

function scaleTicks(min: number, max: number): number[] {
  const ticks = buildTicks(min, max, 7);
  const span = max - min;

  if (!Number.isFinite(span) || span <= 0) {
    if (Number.isFinite(min) && Number.isFinite(max) && max > min) {
      return [cleanZero(min), cleanZero(max)];
    }

    return ticks;
  }

  if (!ticks.some((tick) => Math.abs(tick - min) < span * 0.04)) {
    ticks.unshift(cleanZero(min));
  }

  if (!ticks.some((tick) => Math.abs(tick - max) < span * 0.04)) {
    ticks.push(cleanZero(max));
  }

  return ticks;
}

function niceStep(rawStep: number): number {
  if (!Number.isFinite(rawStep) || rawStep <= 0) {
    return 1;
  }

  const safe = Math.max(rawStep, 1e-6);
  const exponent = Math.floor(Math.log10(safe));
  const base = 10 ** exponent;
  const fraction = safe / base;

  if (fraction <= 1) {
    return base;
  }

  if (fraction <= 2) {
    return 2 * base;
  }

  if (fraction <= 5) {
    return 5 * base;
  }

  return 10 * base;
}

function unitRatio(value: number, min: number, max: number): number {
  const span = max - min;

  if (Number.isFinite(span) && span > 0) {
    return (value - min) / span;
  }

  const halfSpan = max / 2 - min / 2;

  if (Number.isFinite(halfSpan) && halfSpan > 0) {
    return (value / 2 - min / 2) / halfSpan;
  }

  return 0.5;
}

function cleanZero(value: number): number {
  return Math.abs(value) < 1e-10 ? 0 : value;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
