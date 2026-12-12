import {
  type PointerEvent,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Frame, formatNumber, text, toneColor, toneSoft } from "~/ui/visuals/shared";
import { Controls, Legend, ResetButton } from "./controls";
import {
  type ChartLayout,
  type ChartSpec,
  computeChart,
  initialVars,
  type PlotBox,
  type PlottedBar,
  type PlottedGuide,
  type PlottedMarker,
  parseChart,
  readVar,
  withVar,
} from "./layout";

type ChartProps = {
  item: Record<string, unknown>;
  caption?: ReactNode;
};

type CrosshairPoint = {
  id: string;
  label: string;
  color: PlottedMarker["color"];
  x: number;
  y: number;
  sx: number;
  sy: number;
  visible: boolean;
};

type RectBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type GuideLabelLayout = {
  x: number;
  y: number;
  anchor: "start" | "end";
  box: RectBox;
};

export type MarkerPillPlacement = RectBox;

export function Chart({ item, caption }: ChartProps) {
  const spec = useMemo(() => parseChart(item), [item]);
  const defaults = useMemo(() => initialVars(spec.controls), [spec]);
  const [prevSpec, setPrevSpec] = useState(spec);
  const [vars, setVars] = useState<Record<string, number>>(defaults);
  const [activeSeries, setActiveSeries] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const [hoveredMarker, setHoveredMarker] = useState<number | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const clipId = useId();
  let activeVars = vars;

  if (prevSpec !== spec) {
    activeVars = defaults;
    setPrevSpec(spec);
    setVars(defaults);
    setActiveSeries(null);
    setHoverX(null);
    setHoveredBar(null);
    setSelectedBar(null);
    setHoveredMarker(null);
    setSelectedMarker(null);
  }

  const activeBar = hoveredBar ?? selectedBar;
  const activeMarker = hoveredMarker ?? selectedMarker;
  const layout = useMemo(() => computeChart(spec, activeVars), [spec, activeVars]);
  const dirty = spec.controls.some(
    (c) => readVar(activeVars, c.name, c.value) !== c.value,
  );
  const resolvedCaption = hasNode(caption) ? caption : text(item.caption);

  if (layout.empty) {
    return (
      <Frame kind="chart" title={spec.title} alt={spec.alt} caption={resolvedCaption}>
        <p className="chart-empty">Nenhum dado disponível para exibir o gráfico.</p>
      </Frame>
    );
  }

  const crosshair = resolveCrosshair(layout, activeVars, hoverX);
  const label = spec.alt || spec.title || "Gráfico";
  const resetTool = dirty ? (
    <ResetButton onReset={() => setVars(defaults)} />
  ) : undefined;
  const readout = (
    <Readout
      layout={layout}
      crosshair={crosshair}
      activeBar={activeBar}
      activeMarker={activeMarker}
    />
  );

  function handlePointer(event: PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;

    if (!svg || layout.kind === "bar") {
      return;
    }

    const rect = svg.getBoundingClientRect();

    if (rect.width <= 0) {
      return;
    }

    const svgX = ((event.clientX - rect.left) / rect.width) * layout.box.width;

    if (svgX < layout.box.left || svgX > layout.box.right) {
      setHoverX(null);
      return;
    }

    setHoveredMarker(null);
    setHoverX(layout.invertX(svgX));
  }

  return (
    <Frame
      kind="chart"
      title={spec.title}
      alt={spec.alt}
      tools={resetTool}
      note={readout}
      caption={resolvedCaption}
    >
      <Controls
        controls={spec.controls}
        values={activeVars}
        onChange={(name, value) => setVars((prev) => withVar(prev, name, value))}
      />
      <div className="chart-stage">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${layout.box.width} ${layout.box.height}`}
          className="chart-svg"
          role="img"
          aria-label={label}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setHoverX(null)}
        >
          <title>{label}</title>
          <defs>
            <clipPath id={clipId}>
              <rect
                x={layout.box.left - 2}
                y={layout.box.top - 2}
                width={layout.box.plotWidth + 4}
                height={layout.box.plotHeight + 4}
              />
            </clipPath>
          </defs>
          <PlotAxes spec={spec} layout={layout} />
          <PlotGuides layout={layout} clipId={clipId} />
          {layout.kind === "bar" ? (
            <PlotBars layout={layout} clipId={clipId} activeBar={activeBar} />
          ) : (
            <PlotCurves
              layout={layout}
              clipId={clipId}
              activeSeries={activeSeries}
              crosshair={crosshair}
            />
          )}
          <PlotMarkers layout={layout} activeMarker={activeMarker} />
        </svg>
        <HitTargets
          layout={layout}
          selectedBar={selectedBar}
          selectedMarker={selectedMarker}
          onHoverBar={setHoveredBar}
          onSelectBar={(index) =>
            setSelectedBar((prev) => (prev === index ? null : index))
          }
          onHoverMarker={(index) => {
            if (index !== null) {
              setHoverX(null);
            }

            setHoveredMarker(index);
          }}
          onSelectMarker={(index) => {
            setHoverX(null);
            setSelectedMarker((prev) => (prev === index ? null : index));
          }}
        />
      </div>
      <Legend series={layout.series} active={activeSeries} onSelect={setActiveSeries} />
    </Frame>
  );
}

function PlotAxes({ spec, layout }: { spec: ChartSpec; layout: ChartLayout }) {
  const { box, xDomain, yDomain, xTicks, yTicks, mapX, mapY } = layout;
  const showXZero = layout.kind !== "bar" && xDomain[0] <= 0 && xDomain[1] >= 0;
  const showYZero = yDomain[0] <= 0 && yDomain[1] >= 0;

  return (
    <g>
      {spec.grid && (
        <g className="chart-grid">
          {yTicks.map((tick) => {
            const y = mapY(tick);

            return (
              <line key={`gy-${tick}`} x1={box.left} y1={y} x2={box.right} y2={y} />
            );
          })}
          {layout.kind !== "bar" &&
            xTicks.map((tick) => {
              const x = mapX(tick);

              return (
                <line key={`gx-${tick}`} x1={x} y1={box.top} x2={x} y2={box.bottom} />
              );
            })}
        </g>
      )}
      {showXZero && (
        <line
          x1={mapX(0)}
          y1={box.top}
          x2={mapX(0)}
          y2={box.bottom}
          className="chart-axis"
        />
      )}
      {showYZero && (
        <line
          x1={box.left}
          y1={mapY(0)}
          x2={box.right}
          y2={mapY(0)}
          className="chart-axis"
        />
      )}
      <rect
        x={box.left}
        y={box.top}
        width={box.plotWidth}
        height={box.plotHeight}
        className="chart-frame"
      />
      {yTicks.map((tick) => (
        <text
          key={`yt-${tick}`}
          x={box.left - 8}
          y={mapY(tick)}
          textAnchor="end"
          dominantBaseline="central"
          className="chart-tick"
        >
          {formatNumber(tick)}
        </text>
      ))}
      {xTicks.map((tick) => (
        <text
          key={`xt-${tick}`}
          x={mapX(tick)}
          y={box.bottom + 16}
          textAnchor="middle"
          className="chart-tick"
        >
          {formatNumber(tick)}
        </text>
      ))}
      {spec.xLabel && (
        <text
          x={box.left + box.plotWidth / 2}
          y={box.height - 8}
          textAnchor="middle"
          className="chart-axis-text"
        >
          {spec.xLabel}
        </text>
      )}
      {spec.yLabel && (
        <text
          x={15}
          y={box.top + box.plotHeight / 2}
          textAnchor="middle"
          transform={`rotate(-90 15 ${box.top + box.plotHeight / 2})`}
          className="chart-axis-text"
        >
          {spec.yLabel}
        </text>
      )}
    </g>
  );
}

function PlotGuides({ layout, clipId }: { layout: ChartLayout; clipId: string }) {
  const { box, guides } = layout;

  if (guides.length === 0) {
    return null;
  }

  const labelLayouts = resolveGuideLabels(layout);

  return (
    <g clipPath={`url(#${clipId})`}>
      {guides.map((guide, index) => {
        const isX = guide.axis === "x";
        const x1 = isX ? guide.pos : box.left;
        const y1 = isX ? box.top : guide.pos;
        const x2 = isX ? guide.pos : box.right;
        const y2 = isX ? box.bottom : guide.pos;
        const labelLayout = labelLayouts[index];

        return (
          <g key={guide.id}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeDasharray={guide.dashed ? "5 4" : undefined}
              className="chart-guide"
            />
            {guide.label && labelLayout && (
              <text
                x={labelLayout.x}
                y={labelLayout.y}
                textAnchor={labelLayout.anchor}
                className="chart-guide-label"
              >
                {guide.label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function PlotCurves({
  layout,
  clipId,
  activeSeries,
  crosshair,
}: {
  layout: ChartLayout;
  clipId: string;
  activeSeries: number | null;
  crosshair: { sx: number; points: CrosshairPoint[] } | null;
}) {
  return (
    <g clipPath={`url(#${clipId})`}>
      {layout.shaded.map((region) => {
        const dimmed = activeSeries !== null && activeSeries !== region.series;

        return (
          <g key={region.id} className="chart-shaded" data-dimmed={dimmed || undefined}>
            <path d={region.path} fill={toneSoft(region.color)} />
            {region.edges.map((edge) => (
              <line
                key={`${region.id}-${edge.side}`}
                x1={edge.x}
                y1={edge.y1}
                x2={edge.x}
                y2={edge.y2}
                stroke={toneColor(region.color)}
                strokeDasharray="4 3"
                className="chart-shaded-edge"
              />
            ))}
            {region.label && (
              <text
                x={region.labelX}
                y={region.labelY}
                textAnchor="middle"
                dominantBaseline="central"
                className="chart-shaded-label"
              >
                {region.label}
              </text>
            )}
          </g>
        );
      })}
      {layout.series.map((entry, index) => {
        const dimmed = activeSeries !== null && activeSeries !== index;

        return (
          <g key={entry.id} className="chart-series" data-dimmed={dimmed || undefined}>
            {!entry.scatter && entry.area && entry.areaPath && (
              <path d={entry.areaPath} fill={toneSoft(entry.color)} />
            )}
            {!entry.scatter && entry.linePath && (
              <path
                d={entry.linePath}
                fill="none"
                stroke={toneColor(entry.color)}
                strokeWidth={activeSeries === index ? 3 : 2.5}
                strokeDasharray={entry.dashed ? "6 4" : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {(entry.scatter || entry.discrete) &&
              entry.samples.map((sample) => (
                <circle
                  key={sample.id}
                  cx={sample.sx}
                  cy={sample.sy}
                  r={entry.scatter ? (activeSeries === index ? 4.5 : 4) : 3.5}
                  fill={toneColor(entry.color)}
                  stroke="var(--surface)"
                  strokeWidth={1.5}
                  className={entry.scatter ? "chart-scatter-point" : undefined}
                />
              ))}
          </g>
        );
      })}
      {crosshair && (
        <g className="chart-crosshair-layer">
          <line
            x1={crosshair.sx}
            y1={layout.box.top}
            x2={crosshair.sx}
            y2={layout.box.bottom}
            className="chart-crosshair"
          />
          {crosshair.points
            .filter((point) => point.visible)
            .map((point) => (
              <circle
                key={point.id}
                cx={point.sx}
                cy={point.sy}
                r={4.5}
                fill={toneColor(point.color)}
                stroke="var(--surface)"
                strokeWidth={2}
              />
            ))}
        </g>
      )}
    </g>
  );
}

function PlotBars({
  layout,
  clipId,
  activeBar,
}: {
  layout: ChartLayout;
  clipId: string;
  activeBar: number | null;
}) {
  const slotWidth = layout.box.plotWidth / Math.max(1, layout.bars.length);
  const maxLabelWidth = Math.max(48, slotWidth - 10);

  return (
    <g>
      <g clipPath={`url(#${clipId})`}>
        {layout.bars.map((bar, index) => (
          <rect
            key={bar.id}
            x={bar.x}
            y={bar.y}
            width={bar.width}
            height={bar.height}
            rx={3}
            fill={toneColor(bar.color)}
            className="chart-bar"
            data-active={activeBar === index || undefined}
          />
        ))}
      </g>
      <g>
        {layout.bars.map((bar) => {
          const lines = wrapBarLabel(bar.label, maxLabelWidth);

          if (lines.length === 1) {
            return (
              <text
                key={`label-${bar.id}`}
                x={bar.labelX}
                y={layout.box.bottom + 16}
                textAnchor="middle"
                className="chart-tick"
              >
                {bar.label}
              </text>
            );
          }

          const [firstLine, secondLine] = lines;

          return (
            <text
              key={`label-${bar.id}`}
              x={bar.labelX}
              y={layout.box.bottom + 14}
              textAnchor="middle"
              className="chart-tick"
            >
              <tspan x={bar.labelX} dy={0}>
                {firstLine}
              </tspan>
              <tspan x={bar.labelX} dy={13}>
                {secondLine}
              </tspan>
            </text>
          );
        })}
      </g>
    </g>
  );
}

function PlotMarkers({
  layout,
  activeMarker,
}: {
  layout: ChartLayout;
  activeMarker: number | null;
}) {
  if (layout.markers.length === 0) {
    return null;
  }

  const placements = placeChartMarkers(layout);

  return (
    <g>
      {layout.markers.map((marker, index) => {
        const pill = placements[index];

        return (
          <g
            key={marker.id}
            className="chart-marker"
            data-active={activeMarker === index || undefined}
          >
            <circle
              cx={marker.sx}
              cy={marker.sy}
              r={5}
              fill={marker.hollow ? "var(--surface)" : toneColor(marker.color)}
              stroke={marker.hollow ? toneColor(marker.color) : "var(--surface)"}
              strokeWidth={2.5}
              data-hollow={marker.hollow || undefined}
            />
            <rect
              x={pill.x}
              y={pill.y}
              width={pill.width}
              height={pill.height}
              rx={4}
              className="chart-marker-box"
            />
            <text
              x={pill.x + pill.width / 2}
              y={pill.y + pill.height / 2}
              textAnchor="middle"
              dominantBaseline="central"
              className="chart-marker-label"
            >
              {marker.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function HitTargets({
  layout,
  selectedBar,
  selectedMarker,
  onHoverBar,
  onSelectBar,
  onHoverMarker,
  onSelectMarker,
}: {
  layout: ChartLayout;
  selectedBar: number | null;
  selectedMarker: number | null;
  onHoverBar: (index: number | null) => void;
  onSelectBar: (index: number) => void;
  onHoverMarker: (index: number | null) => void;
  onSelectMarker: (index: number) => void;
}) {
  const { width, height } = layout.box;

  return (
    <>
      {layout.bars.map((bar, index) => {
        const selected = selectedBar === index;
        const top = Math.max(layout.box.top, Math.min(layout.box.bottom, bar.y));
        const bottom = Math.max(
          layout.box.top,
          Math.min(layout.box.bottom, bar.y + bar.height),
        );
        const hitHeight = Math.min(
          layout.box.plotHeight,
          Math.max(24, Math.max(0, bottom - top)),
        );
        const hitTop = Math.max(
          layout.box.top,
          Math.min(top, layout.box.bottom - hitHeight),
        );

        return (
          <button
            key={`hit-${bar.id}`}
            type="button"
            className="chart-hit"
            aria-label={`${bar.label}: ${formatNumber(bar.value)}`}
            aria-pressed={selected}
            style={{
              left: `${(bar.x / width) * 100}%`,
              top: `${(hitTop / height) * 100}%`,
              width: `${(bar.width / width) * 100}%`,
              height: `${(hitHeight / height) * 100}%`,
            }}
            onPointerEnter={() => onHoverBar(index)}
            onPointerLeave={() => onHoverBar(null)}
            onFocus={() => onHoverBar(index)}
            onBlur={() => onHoverBar(null)}
            onClick={() => onSelectBar(index)}
          />
        );
      })}
      {layout.markers.map((marker, index) => {
        const selected = selectedMarker === index;
        const size = 24;

        return (
          <button
            key={`hit-${marker.id}`}
            type="button"
            className="chart-hit"
            aria-label={`${marker.label}: (${formatNumber(marker.x)}, ${formatNumber(marker.y)})`}
            aria-pressed={selected}
            style={{
              left: `${((marker.sx - size / 2) / width) * 100}%`,
              top: `${((marker.sy - size / 2) / height) * 100}%`,
              width: `${(size / width) * 100}%`,
              height: `${(size / height) * 100}%`,
            }}
            onPointerEnter={() => onHoverMarker(index)}
            onPointerLeave={() => onHoverMarker(null)}
            onFocus={() => onHoverMarker(index)}
            onBlur={() => onHoverMarker(null)}
            onClick={() => onSelectMarker(index)}
          />
        );
      })}
    </>
  );
}

function Readout({
  layout,
  crosshair,
  activeBar,
  activeMarker,
}: {
  layout: ChartLayout;
  crosshair: { x: number; points: CrosshairPoint[] } | null;
  activeBar: number | null;
  activeMarker: number | null;
}) {
  if (layout.kind === "bar") {
    const bar: PlottedBar | undefined =
      activeBar !== null ? layout.bars[activeBar] : undefined;

    if (!bar) {
      return (
        <div className="chart-readout">
          <span className="visual-hint">
            Passe o ponteiro ou selecione uma barra para ver o valor.
          </span>
        </div>
      );
    }

    return (
      <div className="chart-readout">
        <span
          className="chart-swatch"
          style={{ color: toneColor(bar.color) }}
          aria-hidden="true"
        />
        <strong>{bar.label}:</strong>
        <span>{formatNumber(bar.value)}</span>
        {bar.note && <span className="visual-hint">{bar.note}</span>}
      </div>
    );
  }

  const marker = activeMarker !== null ? layout.markers[activeMarker] : undefined;

  if (marker) {
    return (
      <div className="chart-readout">
        <span
          className="chart-swatch"
          style={{ color: toneColor(marker.color) }}
          aria-hidden="true"
        />
        <strong>{marker.label}:</strong>
        <span>
          ({formatNumber(marker.x)}, {formatNumber(marker.y)})
        </span>
      </div>
    );
  }

  if (!crosshair) {
    return (
      <div className="chart-readout">
        <span className="visual-hint">
          Passe o ponteiro sobre o gráfico para ler os valores.
        </span>
      </div>
    );
  }

  return (
    <div className="chart-readout">
      <span className="chart-readout-item">
        <strong>x:</strong> {formatNumber(crosshair.x)}
      </span>
      {crosshair.points.map((point) => (
        <span key={point.id} className="chart-readout-item">
          <span
            className="chart-swatch"
            style={{ color: toneColor(point.color) }}
            aria-hidden="true"
          />
          <strong>{point.label}:</strong>{" "}
          {Number.isFinite(point.y) ? formatNumber(point.y) : "indefinido"}
        </span>
      ))}
    </div>
  );
}

function resolveCrosshair(
  layout: ChartLayout,
  vars: Record<string, number>,
  hoverX: number | null,
) {
  if (hoverX === null || layout.kind === "bar") {
    return null;
  }

  const points: CrosshairPoint[] = [];
  let snappedX = hoverX;
  let snappedSx = layout.mapX(hoverX);

  for (const entry of layout.series) {
    if (entry.evaluate) {
      const y = entry.evaluate(withVar(vars, "x", hoverX));
      const visible =
        Number.isFinite(y) && y >= layout.yDomain[0] && y <= layout.yDomain[1];

      points.push({
        id: entry.id,
        label: entry.label,
        color: entry.color,
        x: hoverX,
        y,
        sx: snappedSx,
        sy: Number.isFinite(y) ? layout.mapY(y) : 0,
        visible,
      });

      continue;
    }

    const nearest = findNearest(entry.samples, hoverX);

    if (nearest) {
      snappedX = nearest.x;
      snappedSx = nearest.sx;
      points.push({
        id: entry.id,
        label: entry.label,
        color: entry.color,
        x: nearest.x,
        y: nearest.y,
        sx: nearest.sx,
        sy: nearest.sy,
        visible: nearest.y >= layout.yDomain[0] && nearest.y <= layout.yDomain[1],
      });
    }
  }

  return { x: snappedX, sx: snappedSx, points };
}

function findNearest(
  samples: ChartLayout["series"][number]["samples"],
  targetX: number,
) {
  let best = samples[0];
  let bestDist = Infinity;

  for (const sample of samples) {
    const dist = Math.abs(sample.x - targetX);

    if (dist < bestDist) {
      best = sample;
      bestDist = dist;
    }
  }

  return best;
}

export function placeChartMarkers(layout: ChartLayout): MarkerPillPlacement[] {
  const { box, markers } = layout;

  if (markers.length === 0) {
    return [];
  }

  const guideBoxes = resolveGuideLabels(layout)
    .filter((entry): entry is GuideLabelLayout => entry !== null)
    .map((entry) => entry.box);
  const shadedBoxes = layout.shaded
    .filter((region): region is typeof region & { label: string } =>
      Boolean(region.label),
    )
    .map((region) => {
      const width = estimateChartTextWidth(region.label);

      return {
        x: round(region.labelX - width / 2),
        y: round(region.labelY - 7),
        width,
        height: 14,
      };
    });
  const staticLabelBoxes = [...guideBoxes, ...shadedBoxes];
  const dotBoxes = markers.map((marker) => ({
    x: marker.sx - 7,
    y: marker.sy - 7,
    width: 14,
    height: 14,
  }));
  const placed: RectBox[] = [];
  const maxWidth = Math.max(44, box.plotWidth - 12);
  const boxH = 20;
  const minY = box.top + 4;
  const maxY = Math.max(minY, box.bottom - boxH - 4);

  return markers.map((marker) => {
    const boxW = Math.min(
      maxWidth,
      Math.max(44, estimateChartTextWidth(marker.label) + 14),
    );
    const minX = box.left + 6;
    const maxX = Math.max(minX, box.right - boxW - 6);
    const candidates = markerCandidates(marker, boxW, boxH, minX, maxX, minY, maxY);
    let best = candidates[0];
    let bestScore = Infinity;

    for (const candidate of candidates) {
      const score = scoreMarkerCandidate(
        candidate.box,
        candidate.rank,
        marker,
        staticLabelBoxes,
        placed,
        dotBoxes,
      );

      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }

    placed.push(best.box);

    return best.box;
  });
}

function resolveGuideLabels(layout: ChartLayout): Array<GuideLabelLayout | null> {
  const { box, guides } = layout;
  const placed: RectBox[] = [];

  return guides.map((guide) => {
    if (!guide.label) {
      return null;
    }

    const resolved = placeGuideLabel(guide, guide.label, box, placed);

    placed.push(resolved.box);

    return resolved;
  });
}

function placeGuideLabel(
  guide: PlottedGuide,
  label: string,
  box: PlotBox,
  placed: ReadonlyArray<RectBox>,
): GuideLabelLayout {
  const textW = estimateChartTextWidth(label);
  const isX = guide.axis === "x";
  let anchor: "start" | "end";
  let x: number;
  let y: number;

  if (isX) {
    const flipMargin = Math.max(84, textW + 12);
    const onLeft = guide.pos > box.right - flipMargin;

    anchor = onLeft ? "end" : "start";
    x = onLeft
      ? Math.max(guide.pos - 5, Math.min(box.right - 4, box.left + 4 + textW))
      : Math.min(guide.pos + 5, Math.max(box.left + 4, box.right - 4 - textW));
    y = box.top + 13;
  } else {
    anchor = "end";
    x = box.right - 6;
    y = guide.pos < box.top + 16 ? guide.pos + 13 : guide.pos - 5;
  }

  let rect = guideLabelRect(x, y, textW, anchor);

  if (hasAnyOverlap(rect, placed, 2)) {
    const altYs = isX
      ? [box.top + 29, box.top + 45, box.top + 61]
      : [
          y < guide.pos ? guide.pos + 13 : guide.pos - 5,
          guide.pos + 27,
          guide.pos - 19,
        ];

    for (const candidateY of altYs) {
      const clampedY = clamp(candidateY, box.top + 13, box.bottom - 4);
      const candidateRect = guideLabelRect(x, clampedY, textW, anchor);

      if (!hasAnyOverlap(candidateRect, placed, 2)) {
        y = clampedY;
        rect = candidateRect;
        break;
      }
    }
  }

  return { x: round(x), y: round(y), anchor, box: rect };
}

function guideLabelRect(
  x: number,
  y: number,
  width: number,
  anchor: "start" | "end",
): RectBox {
  return {
    x: round(anchor === "end" ? x - width : x),
    y: round(y - 11),
    width,
    height: 14,
  };
}

function markerCandidates(
  marker: PlottedMarker,
  boxW: number,
  boxH: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
): Array<{ box: RectBox; rank: number }> {
  const result: Array<{ box: RectBox; rank: number }> = [];
  const add = (rawX: number, rawY: number, rank: number) => {
    result.push({
      box: {
        x: round(clamp(rawX, minX, maxX)),
        y: round(clamp(rawY, minY, maxY)),
        width: boxW,
        height: boxH,
      },
      rank,
    });
  };

  add(marker.sx - boxW / 2, marker.sy - boxH - 9, 0);
  add(marker.sx - boxW / 2, marker.sy + 9, 1);
  add(marker.sx + 10, marker.sy - boxH / 2, 2);
  add(marker.sx - boxW - 10, marker.sy - boxH / 2, 3);
  add(marker.sx + 10, marker.sy - boxH - 6, 4);
  add(marker.sx + 10, marker.sy + 6, 5);
  add(marker.sx - boxW - 10, marker.sy - boxH - 6, 6);
  add(marker.sx - boxW - 10, marker.sy + 6, 7);

  for (let step = 1; step <= 4; step += 1) {
    const shiftY = step * 24;
    const baseRank = 8 + (step - 1) * 6;

    add(marker.sx - boxW / 2, marker.sy - boxH - 9 - shiftY, baseRank);
    add(marker.sx - boxW / 2, marker.sy + 9 + shiftY, baseRank + 1);
    add(marker.sx + 10, marker.sy - boxH / 2 - shiftY, baseRank + 2);
    add(marker.sx + 10, marker.sy - boxH / 2 + shiftY, baseRank + 3);
    add(marker.sx - boxW - 10, marker.sy - boxH / 2 - shiftY, baseRank + 4);
    add(marker.sx - boxW - 10, marker.sy - boxH / 2 + shiftY, baseRank + 5);
  }

  for (let step = 1; step <= 2; step += 1) {
    const shiftX = step * Math.max(36, Math.ceil(boxW * 0.6));
    const baseRank = 32 + (step - 1) * 4;

    add(marker.sx - boxW / 2 + shiftX, marker.sy - boxH - 9, baseRank);
    add(marker.sx - boxW / 2 - shiftX, marker.sy - boxH - 9, baseRank + 1);
    add(marker.sx - boxW / 2 + shiftX, marker.sy + 9, baseRank + 2);
    add(marker.sx - boxW / 2 - shiftX, marker.sy + 9, baseRank + 3);
  }

  return result;
}

function scoreMarkerCandidate(
  candidate: RectBox,
  rank: number,
  marker: PlottedMarker,
  guideBoxes: ReadonlyArray<RectBox>,
  placed: ReadonlyArray<RectBox>,
  dotBoxes: ReadonlyArray<RectBox>,
): number {
  let directOverlap = 0;
  let paddedOverlap = 0;
  let dotOverlap = 0;

  for (const obstacle of guideBoxes) {
    directOverlap += rectOverlapArea(candidate, obstacle, 0);
    paddedOverlap += rectOverlapArea(candidate, obstacle, 4);
  }

  for (const obstacle of placed) {
    directOverlap += rectOverlapArea(candidate, obstacle, 0);
    paddedOverlap += rectOverlapArea(candidate, obstacle, 4);
  }

  for (const dot of dotBoxes) {
    dotOverlap += rectOverlapArea(candidate, dot, 1);
  }

  const dist = Math.hypot(
    candidate.x + candidate.width / 2 - marker.sx,
    candidate.y + candidate.height / 2 - marker.sy,
  );

  return (
    directOverlap * 1000 +
    paddedOverlap * 120 +
    dotOverlap * 200 +
    rank * 8 +
    dist * 0.25
  );
}

function hasAnyOverlap(
  candidate: RectBox,
  obstacles: ReadonlyArray<RectBox>,
  pad: number,
): boolean {
  return obstacles.some((obstacle) => rectOverlapArea(candidate, obstacle, pad) > 0);
}

function rectOverlapArea(a: RectBox, b: RectBox, pad: number): number {
  const overlapX =
    Math.min(a.x + a.width + pad, b.x + b.width) - Math.max(a.x - pad, b.x);

  if (overlapX <= 0) {
    return 0;
  }

  const overlapY =
    Math.min(a.y + a.height + pad, b.y + b.height) - Math.max(a.y - pad, b.y);

  return overlapY > 0 ? overlapX * overlapY : 0;
}

function estimateChartTextWidth(label: string): number {
  let total = 0;

  for (const ch of label) {
    if (ch === " ") {
      total += 3.2;
    } else if ("ilI1.,:;!|()tfrj·".includes(ch)) {
      total += 4.2;
    } else if ("MWmwOQGDAΔΩμ–—".includes(ch)) {
      total += 8.4;
    } else {
      total += 6.8;
    }
  }

  return Math.ceil(Math.max(total, label.length * 6.4));
}

function wrapBarLabel(label: string, maxWidth: number): string[] {
  const trimmed = label.trim();

  if (estimateChartTextWidth(trimmed) <= maxWidth) {
    return [trimmed];
  }

  const words = trimmed.split(/\s+/);

  if (words.length < 2) {
    return [trimmed];
  }

  let best: [string, string] = [words[0], words.slice(1).join(" ")];
  let bestWidth = Math.max(
    estimateChartTextWidth(best[0]),
    estimateChartTextWidth(best[1]),
  );

  for (let split = 1; split < words.length; split += 1) {
    const first = words.slice(0, split).join(" ");
    const second = words.slice(split).join(" ");
    const width = Math.max(
      estimateChartTextWidth(first),
      estimateChartTextWidth(second),
    );

    if (width < bestWidth) {
      best = [first, second];
      bestWidth = width;
    }
  }

  return best;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round(value: number): number {
  const normalized = Math.round(value * 100) / 100;

  return normalized === 0 ? 0 : normalized;
}

function hasNode(node: ReactNode): boolean {
  if (typeof node === "string") {
    return node.trim().length > 0;
  }

  return node !== undefined && node !== null && node !== false;
}
