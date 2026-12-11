import type { CSSProperties } from "react";
import { useId } from "react";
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

const tones: Tone[] = ["accent", "success", "warning", "danger", "area", "ink"];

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
    plot.left + ((x - bounds.xMin) / (bounds.xMax - bounds.xMin)) * plot.width;
  const mapY = (y: number) =>
    plot.top +
    plot.height -
    ((y - bounds.yMin) / (bounds.yMax - bounds.yMin)) * plot.height;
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
    labelOffsetRatio: 0.5,
  }));

  if (showResultant && data.vectors.length >= 2) {
    arrows.push({
      id: "resultant",
      from: [mapX(resultOrigin[0]), mapY(resultOrigin[1])],
      to: [mapX(resultEnd[0]), mapY(resultEnd[1])],
      label: "Resultante",
      tone: "ink",
      dashed: true,
      labelOffsetRatio: 0.62,
    });
  }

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
              x={plot.left + plot.width}
              y={axisY - 8}
              textAnchor="end"
            >
              {data.xLabel}
            </text>
          )}
          {data.yLabel && (
            <text
              className="diagram-axis-name"
              x={axisX + 8}
              y={plot.top + 10}
              textAnchor="start"
            >
              {data.yLabel}
            </text>
          )}
          {arrows.map((arrow) => (
            <VectorArrow
              key={arrow.id}
              from={arrow.from}
              to={arrow.to}
              label={arrow.label}
              tone={arrow.tone}
              markerId={`${markerId}-${arrow.tone}`}
              selected={selectedId === arrow.id}
              dashed={arrow.dashed}
              labelOffsetRatio={arrow.labelOffsetRatio}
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
  dashed,
  labelOffsetRatio,
}: {
  from: [number, number];
  to: [number, number];
  label: string;
  tone: Tone;
  markerId: string;
  selected: boolean;
  dashed: boolean;
  labelOffsetRatio: number;
}) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  const color = toneColor(tone);

  if (length < 2) {
    return (
      <g className="diagram-vector" data-selected={selected ? "true" : undefined}>
        <circle
          cx={from[0]}
          cy={from[1]}
          r={selected ? "7" : "5.5"}
          fill={toneSoft(tone)}
          stroke={color}
          strokeWidth={selected ? "2.5" : "2"}
        />
        <text
          className="diagram-vector-label"
          x={clamp(from[0] + 12, 24, 536)}
          y={clamp(from[1] - 10, 18, 304)}
          fill={color}
        >
          {label}
        </text>
      </g>
    );
  }

  const ux = dx / length;
  const uy = dy / length;
  const endX = to[0] - ux * 5.4;
  const endY = to[1] - uy * 5.4;
  let nx = -uy;
  let ny = ux;

  if (ny > 0.15 || (Math.abs(ny) <= 0.15 && nx < 0)) {
    nx = -nx;
    ny = -ny;
  }

  if (dashed) {
    nx = -nx;
    ny = -ny;
  }

  const anchorX = from[0] + dx * labelOffsetRatio + nx * 15;
  const anchorY = from[1] + dy * labelOffsetRatio + ny * 15;
  const labelX = clamp(anchorX, 28, 532);
  const labelY = clamp(anchorY, 16, 306);

  return (
    <g className="diagram-vector" data-selected={selected ? "true" : undefined}>
      {selected && (
        <line
          x1={from[0]}
          y1={from[1]}
          x2={endX}
          y2={endY}
          stroke={toneSoft(tone)}
          strokeWidth="8"
          strokeLinecap="round"
        />
      )}
      <line
        x1={from[0]}
        y1={from[1]}
        x2={endX}
        y2={endY}
        stroke={color}
        strokeWidth={selected ? "3.2" : dashed ? "2.6" : "2.4"}
        strokeDasharray={dashed ? "6 4" : undefined}
        strokeLinecap="round"
        markerEnd={`url(#${markerId})`}
      />
      <text
        className="diagram-vector-label"
        x={labelX}
        y={labelY}
        textAnchor="middle"
        fill={color}
      >
        {label}
      </text>
    </g>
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
  const width = 560;
  const height = 224;
  const trackLeft = 40;
  const trackRight = 520;
  const trackWidth = trackRight - trackLeft;
  const trackY = 148;
  const span = data.max - data.min;
  const ticks = scaleTicks(data.min, data.max);
  const placed = placeScaleStops(data.stops, data.min, span, trackLeft, trackWidth);

  return (
    <section
      className="diagram-scale-wrap"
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
          const x = trackLeft + ((tick - data.min) / span) * trackWidth;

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
                style={{ "--diagram-tone": color } as CSSProperties}
              >
                <path d={stemPath} className="diagram-scale-stem" />
                <circle
                  cx={anchorX}
                  cy={trackY}
                  r={selected ? "6" : "4.5"}
                  className="diagram-scale-dot"
                />
              </g>
            );
          })}
        </g>
        {placed.map(({ stop, pillX, pillY, pillWidth }) => {
          const selected = selectedId === stop.id;
          const tone = stop.tone;
          const color = toneColor(tone);

          return (
            <g
              key={stop.id}
              className="diagram-scale-stop"
              data-selected={selected ? "true" : undefined}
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
            onClick={() => onSelect(stop.id)}
            onFocus={() => onSelect(stop.id)}
          />
        );
      })}
    </section>
  );
}

function placeScaleStops(
  stops: ScaleStop[],
  min: number,
  span: number,
  trackLeft: number,
  trackWidth: number,
) {
  const tierY = [104, 66, 28];
  const tierRight = [-Infinity, -Infinity, -Infinity];
  const sorted = [...stops].sort((a, b) => a.at - b.at);

  return sorted.map((stop, index) => {
    const ratio = clamp((stop.at - min) / span, 0, 1);
    const anchorX = trackLeft + ratio * trackWidth;
    const pillWidth = Math.max(52, stop.label.length * 6.8 + 18);
    const pillX = clamp(anchorX, 10 + pillWidth / 2, 550 - pillWidth / 2);
    const leftEdge = pillX - pillWidth / 2;
    let tier = tierRight.findIndex((right) => leftEdge >= right + 8);

    if (tier === -1) {
      tier = index % tierY.length;
    }

    tierRight[tier] = Math.max(tierRight[tier], pillX + pillWidth / 2);

    return {
      stop,
      anchorX,
      pillX,
      pillY: tierY[tier],
      pillWidth,
    };
  });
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
  const maxLeft = 48;
  const maxTop = 22;
  const maxW = width - maxLeft - 26;
  const maxH = height - maxTop - 34;
  const spanX = bounds.xMax - bounds.xMin;
  const spanY = bounds.yMax - bounds.yMin;
  const pxPerX = maxW / spanX;
  const pxPerY = maxH / spanY;
  const ratio = Math.max(pxPerX / pxPerY, pxPerY / pxPerX);

  if (ratio > 4) {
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

function buildTicks(min: number, max: number, targetCount: number): number[] {
  const span = max - min;

  if (span <= 0) {
    return [min];
  }

  const step = niceStep(span / Math.max(2, targetCount - 1));
  const start = Math.ceil(min / step - 1e-9) * step;
  const ticks: number[] = [];

  for (let value = start; value <= max + step * 1e-6; value += step) {
    const clean = cleanZero(Number(value.toFixed(6)));

    if (clean >= min - 1e-9 && clean <= max + 1e-9) {
      ticks.push(clean);
    }
  }

  return ticks;
}

function scaleTicks(min: number, max: number): number[] {
  const ticks = buildTicks(min, max, 7);
  const span = max - min;

  if (!ticks.some((tick) => Math.abs(tick - min) < span * 0.04)) {
    ticks.unshift(cleanZero(min));
  }

  if (!ticks.some((tick) => Math.abs(tick - max) < span * 0.04)) {
    ticks.push(cleanZero(max));
  }

  return ticks;
}

function niceStep(rawStep: number): number {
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

function cleanZero(value: number): number {
  return Math.abs(value) < 1e-10 ? 0 : value;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
