import type { ReactNode } from "react";
import { type Tone, toneColor, toneSoft } from "~/ui/visuals/shared";
import {
  angleGeometry,
  arcMidpoint,
  arcPath,
  curveGeometry,
  eyeGeometry,
  pointLabelPlacement,
  polygonCentroid,
  rulerFrame,
  rulerTicks,
  segmentLabelPoint,
  shortenSegment,
  wavePath,
} from "./geometry";
import type {
  AngleElement,
  ArcElement,
  CanvasElement,
  CanvasPanel,
  CircleElement,
  CurveElement,
  EllipseElement,
  EyeElement,
  PointElement,
  PolygonElement,
  RectElement,
  RulerElement,
  SegmentElement,
  ShapeFill,
  TextElement,
  WaveElement,
} from "./parse";

const tones: Tone[] = ["accent", "success", "warning", "danger", "area", "ink"];

export function CanvasDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      {tones.map((tone) => (
        <marker
          key={`arrow-${tone}`}
          id={`${prefix}-arrow-${tone}`}
          viewBox="0 0 10 10"
          refX="6.8"
          refY="5"
          markerWidth="8.5"
          markerHeight="8.5"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M 1 1.8 L 9.4 5 L 1 8.2 L 3 5 Z" fill={toneColor(tone)} />
        </marker>
      ))}
      {tones.map((tone) => (
        <pattern
          key={`hatch-${tone}`}
          id={`${prefix}-hatch-${tone}`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="7" height="7" fill="var(--sunken)" />
          <line
            x1="3.5"
            y1="0"
            x2="3.5"
            y2="7"
            stroke={toneColor(tone)}
            strokeWidth="0.9"
            strokeOpacity="0.24"
          />
        </pattern>
      ))}
    </defs>
  );
}

export function CanvasGrid({
  width,
  height,
  spacing,
}: {
  width: number;
  height: number;
  spacing: number;
}) {
  const vertical: number[] = [];
  const horizontal: number[] = [];

  for (let x = spacing; x < width; x += spacing) {
    vertical.push(x);
  }

  for (let y = spacing; y < height; y += spacing) {
    horizontal.push(y);
  }

  return (
    <g className="canvas-grid">
      {vertical.map((x) => (
        <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={height} />
      ))}
      {horizontal.map((y) => (
        <line key={`hy-${y}`} x1={0} y1={y} x2={width} y2={y} />
      ))}
    </g>
  );
}

export function CanvasPanels({ panels }: { panels: CanvasPanel[] }) {
  return (
    <g className="canvas-panels">
      {panels.map((panel) => (
        <g key={panel.id} data-tone={panel.tone}>
          <rect
            className="canvas-panel-box"
            x={panel.x}
            y={panel.y}
            width={panel.width}
            height={panel.height}
            rx={4}
            fill={panel.tone ? toneSoft(panel.tone) : "var(--sunken)"}
            stroke={panel.tone ? toneColor(panel.tone) : "var(--line-strong)"}
          />
          {panel.title && (
            <text
              className="canvas-panel-title"
              x={panel.x + 10}
              y={panel.y + 16}
              fill={panel.tone ? toneColor(panel.tone) : "var(--text-soft)"}
            >
              {panel.title}
            </text>
          )}
        </g>
      ))}
    </g>
  );
}

export function CanvasShape({
  element,
  prefix,
  selected,
  hovered = false,
}: {
  element: CanvasElement;
  prefix: string;
  selected: boolean;
  hovered?: boolean;
}) {
  const interactive = Boolean(element.note);

  return (
    <g
      className={interactive ? "canvas-el canvas-interactive" : "canvas-el"}
      data-type={element.type}
      data-tone={element.tone}
      data-selected={selected ? "true" : undefined}
      data-hovered={hovered ? "true" : undefined}
      opacity={element.opacity}
    >
      {renderElement(element, prefix)}
    </g>
  );
}

function renderElement(element: CanvasElement, prefix: string): ReactNode {
  switch (element.type) {
    case "rect":
      return renderRect(element, prefix);
    case "circle":
      return renderCircle(element, prefix);
    case "ellipse":
      return renderEllipse(element, prefix);
    case "polygon":
      return renderPolygon(element, prefix);
    case "line":
    case "arrow":
    case "doubleArrow":
      return renderSegment(element, prefix);
    case "arc":
      return renderArc(element);
    case "angle":
      return renderAngle(element);
    case "curve":
      return renderCurve(element, prefix);
    case "wave":
      return renderWave(element);
    case "ruler":
      return renderRuler(element);
    case "point":
      return renderPoint(element);
    case "eye":
      return renderEye(element);
    case "text":
      return renderText(element);
  }
}

function renderRect(el: RectElement, prefix: string): ReactNode {
  const stroke = toneColor(el.tone);
  const fill = resolveFill(el.fill, el.tone, prefix);

  return (
    <>
      <rect
        className="canvas-shape"
        x={el.x}
        y={el.y}
        width={el.width}
        height={el.height}
        rx={el.rx}
        fill={fill}
        stroke={stroke}
        strokeDasharray={dash(el.dashed)}
      />
      {el.label && (
        <text
          className={shapeLabelClass(el.fill)}
          x={el.x + el.width / 2}
          y={el.y + el.height / 2}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderCircle(el: CircleElement, prefix: string): ReactNode {
  const stroke = toneColor(el.tone);
  const fill = resolveFill(el.fill, el.tone, prefix);

  return (
    <>
      <circle
        className="canvas-shape"
        cx={el.cx}
        cy={el.cy}
        r={el.r}
        fill={fill}
        stroke={stroke}
        strokeDasharray={dash(el.dashed)}
      />
      {el.label && (
        <text
          className={shapeLabelClass(el.fill)}
          x={el.cx}
          y={el.cy}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderEllipse(el: EllipseElement, prefix: string): ReactNode {
  const stroke = toneColor(el.tone);
  const fill = resolveFill(el.fill, el.tone, prefix);

  return (
    <>
      <ellipse
        className="canvas-shape"
        cx={el.cx}
        cy={el.cy}
        rx={el.rx}
        ry={el.ry}
        fill={fill}
        stroke={stroke}
        strokeDasharray={dash(el.dashed)}
      />
      {el.label && (
        <text
          className={shapeLabelClass(el.fill)}
          x={el.cx}
          y={el.cy}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderPolygon(el: PolygonElement, prefix: string): ReactNode {
  const stroke = toneColor(el.tone);
  const fill = resolveFill(el.fill, el.tone, prefix);
  const pointsAttr = el.points.map(([x, y]) => `${x},${y}`).join(" ");
  const center = el.label ? polygonCentroid(el.points) : null;

  return (
    <>
      <polygon
        className="canvas-shape"
        points={pointsAttr}
        fill={fill}
        stroke={stroke}
        strokeDasharray={dash(el.dashed)}
      />
      {el.label && center && (
        <text
          className={shapeLabelClass(el.fill)}
          x={center[0]}
          y={center[1]}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderSegment(el: SegmentElement, prefix: string): ReactNode {
  const stroke = toneColor(el.tone);
  const hasStart = el.type === "doubleArrow";
  const hasEnd = el.type === "arrow" || el.type === "doubleArrow";
  const [p1, p2] = shortenSegment(el.from, el.to, hasStart ? 2.2 : 0, hasEnd ? 2.2 : 0);
  const marker = `url(#${prefix}-arrow-${el.tone})`;
  const labelPos = el.label ? segmentLabelPoint(el.from, el.to, el.labelOffset) : null;

  return (
    <>
      <line
        className="canvas-stroke"
        x1={p1[0]}
        y1={p1[1]}
        x2={p2[0]}
        y2={p2[1]}
        stroke={stroke}
        strokeWidth={el.strokeWidth}
        strokeDasharray={dash(el.dashed)}
        strokeLinecap={hasStart || hasEnd ? "butt" : "round"}
        markerStart={hasStart ? marker : undefined}
        markerEnd={hasEnd ? marker : undefined}
      />
      {el.label && labelPos && (
        <text
          className="canvas-halo-label"
          x={labelPos[0]}
          y={labelPos[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fill={stroke}
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderArc(el: ArcElement): ReactNode {
  const stroke = toneColor(el.tone);
  const d = arcPath(el.cx, el.cy, el.r, el.startDeg, el.endDeg, false);

  if (!d) {
    return null;
  }

  const fillD =
    el.fill === "soft" ? arcPath(el.cx, el.cy, el.r, el.startDeg, el.endDeg, true) : "";
  const labelPos = el.label
    ? arcMidpoint(el.cx, el.cy, el.r + 14, el.startDeg, el.endDeg)
    : null;

  return (
    <>
      {fillD && <path className="canvas-arc-fill" d={fillD} fill={toneSoft(el.tone)} />}
      <path
        className="canvas-stroke"
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={1.65}
        strokeDasharray={dash(el.dashed)}
      />
      {el.label && labelPos && (
        <text
          className="canvas-halo-label"
          x={labelPos[0]}
          y={labelPos[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fill={stroke}
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderAngle(el: AngleElement): ReactNode {
  const stroke = toneColor(el.tone);
  const geom = angleGeometry(el.at, el.fromDeg, el.toDeg, el.r, el.right);

  if (!geom.strokePath) {
    return null;
  }

  return (
    <>
      <path className="canvas-angle-fill" d={geom.fillPath} fill={toneSoft(el.tone)} />
      <path
        className="canvas-angle-stroke"
        d={geom.strokePath}
        fill="none"
        stroke={stroke}
        strokeDasharray={dash(el.dashed)}
      />
      {el.label && (
        <text
          className="canvas-halo-label"
          x={geom.labelAt[0]}
          y={geom.labelAt[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fill={stroke}
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderCurve(el: CurveElement, prefix: string): ReactNode {
  const stroke = toneColor(el.tone);
  const geom = curveGeometry(el.from, el.control, el.to, el.control2);
  const marker = el.arrow ? `url(#${prefix}-arrow-${el.tone})` : undefined;

  return (
    <>
      <path
        className="canvas-stroke"
        d={geom.path}
        fill="none"
        stroke={stroke}
        strokeWidth={1.65}
        strokeDasharray={dash(el.dashed)}
        strokeLinecap={el.arrow ? "butt" : "round"}
        markerEnd={marker}
      />
      {el.label && (
        <text
          className="canvas-halo-label"
          x={geom.labelAt[0]}
          y={geom.labelAt[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fill={stroke}
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderWave(el: WaveElement): ReactNode {
  const stroke = toneColor(el.tone);
  const d = wavePath(el.from, el.to, el.amplitude, el.cycles, el.kind);

  if (!d) {
    return null;
  }

  const labelPos = el.label
    ? segmentLabelPoint(el.from, el.to, undefined, el.amplitude + 14)
    : null;

  return (
    <>
      <path
        className="canvas-wave"
        d={d}
        fill="none"
        stroke={stroke}
        strokeDasharray={dash(el.dashed)}
      />
      {el.label && labelPos && (
        <text
          className="canvas-halo-label"
          x={labelPos[0]}
          y={labelPos[1]}
          textAnchor="middle"
          dominantBaseline="central"
          fill={stroke}
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderRuler(el: RulerElement): ReactNode {
  const frame = rulerFrame(el.from, el.to, el.height);

  if (frame.length <= 0) {
    return null;
  }

  const ticks = rulerTicks(
    el.from,
    el.to,
    el.min,
    el.max,
    el.step,
    el.minor,
    el.height,
  );
  const bodyTransform =
    Math.abs(frame.rawAngleDeg) > 0.05
      ? `translate(${el.from[0]} ${el.from[1]}) rotate(${frame.rawAngleDeg})`
      : `translate(${el.from[0]} ${el.from[1]})`;
  const rotate =
    Math.abs(frame.angleDeg) > 0.5
      ? (x: number, y: number) => `rotate(${frame.angleDeg} ${x} ${y})`
      : undefined;
  const x0 = -frame.pad;
  const x1 = frame.length + frame.pad;
  const bodyWidth = frame.length + frame.pad * 2;

  return (
    <>
      <g transform={bodyTransform}>
        <rect
          className="canvas-ruler-body"
          x={x0}
          y={0}
          width={bodyWidth}
          height={el.height}
          rx={4}
        />
        <path
          className="canvas-ruler-band"
          d={rulerBandPath(x0, x1)}
          fill={toneSoft(el.tone)}
        />
        <line className="canvas-ruler-edge" x1={x0 + 4} y1={0} x2={x1 - 4} y2={0} />
      </g>
      {ticks.map((tick) => (
        <g key={`tick-${tick.value}`}>
          <line
            className={`canvas-ruler-tick canvas-ruler-tick-${tick.kind}`}
            x1={tick.at[0]}
            y1={tick.at[1]}
            x2={tick.tip[0]}
            y2={tick.tip[1]}
          />
          {tick.label && tick.labelAt && (
            <text
              className="canvas-ruler-num"
              x={tick.labelAt[0]}
              y={tick.labelAt[1]}
              textAnchor="middle"
              dominantBaseline="central"
              transform={rotate?.(tick.labelAt[0], tick.labelAt[1])}
            >
              {tick.label}
            </text>
          )}
        </g>
      ))}
      {el.unit && (
        <text
          className="canvas-ruler-unit"
          x={frame.unitAt[0]}
          y={frame.unitAt[1]}
          textAnchor="end"
          dominantBaseline="central"
          transform={rotate?.(frame.unitAt[0], frame.unitAt[1])}
        >
          {el.unit}
        </text>
      )}
      {el.label && (
        <text
          className="canvas-ruler-label"
          x={frame.labelAt[0]}
          y={frame.labelAt[1]}
          textAnchor="middle"
          dominantBaseline="central"
          transform={rotate?.(frame.labelAt[0], frame.labelAt[1])}
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function rulerBandPath(x0: number, x1: number): string {
  const left = x0 + 0.5;
  const right = x1 - 0.5;
  const top = 0.5;
  const bottom = 4.5;
  const radius = 3.5;

  return (
    `M ${left} ${bottom} L ${left} ${top + radius} ` +
    `A ${radius} ${radius} 0 0 1 ${left + radius} ${top} ` +
    `L ${right - radius} ${top} ` +
    `A ${radius} ${radius} 0 0 1 ${right} ${top + radius} ` +
    `L ${right} ${bottom} Z`
  );
}

function renderPoint(el: PointElement): ReactNode {
  const stroke = toneColor(el.tone);
  const place = el.label ? pointLabelPlacement(el.at, el.r, el.align) : null;

  return (
    <>
      <circle
        className="canvas-point"
        cx={el.at[0]}
        cy={el.at[1]}
        r={el.r}
        fill={el.hollow ? "var(--surface)" : stroke}
        stroke={el.hollow ? stroke : "var(--surface)"}
      />
      {el.label && place && (
        <text
          className="canvas-halo-label"
          x={place.x}
          y={place.y}
          textAnchor={place.anchor}
          dominantBaseline={place.baseline}
          fill={stroke}
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderEye(el: EyeElement): ReactNode {
  const stroke = toneColor(el.tone);
  const geom = eyeGeometry(el.at, el.size, el.lookAt);
  const transform =
    Math.abs(geom.tiltDeg) > 0.05
      ? `translate(${el.at[0]} ${el.at[1]}) rotate(${geom.tiltDeg})`
      : `translate(${el.at[0]} ${el.at[1]})`;
  const place = el.label ? pointLabelPlacement(el.at, el.size + 2, el.align) : null;

  return (
    <>
      <g transform={transform}>
        <path
          className="canvas-eye-lid"
          d={geom.lidPath}
          fill="var(--surface)"
          stroke={stroke}
          strokeWidth={1.5}
        />
        <circle
          className="canvas-eye-iris"
          cx={geom.irisAt[0]}
          cy={geom.irisAt[1]}
          r={geom.irisR}
          fill={toneSoft(el.tone)}
          stroke={stroke}
        />
        <circle
          className="canvas-eye-pupil"
          cx={geom.pupilAt[0]}
          cy={geom.pupilAt[1]}
          r={geom.pupilR}
          fill={stroke}
        />
      </g>
      {el.label && place && (
        <text
          className="canvas-halo-label"
          x={place.x}
          y={place.y}
          textAnchor={place.anchor}
          dominantBaseline={place.baseline}
          fill={stroke}
        >
          {el.label}
        </text>
      )}
    </>
  );
}

function renderText(el: TextElement): ReactNode {
  const stroke = toneColor(el.tone);
  const charW = el.size === "lg" ? 8.6 : el.size === "sm" ? 6.4 : 7.4;
  const boxH = el.size === "lg" ? 26 : el.size === "sm" ? 20 : 23;
  const padX = 8;
  const boxW = Math.max(28, el.text.length * charW + padX * 2);
  const boxX =
    el.align === "start"
      ? el.at[0] - padX
      : el.align === "end"
        ? el.at[0] - boxW + padX
        : el.at[0] - boxW / 2;

  return (
    <>
      {el.badge && (
        <rect
          className="canvas-text-badge"
          x={boxX}
          y={el.at[1] - boxH / 2}
          width={boxW}
          height={boxH}
          rx={4}
          fill={toneSoft(el.tone)}
          stroke={stroke}
        />
      )}
      <text
        className={el.badge ? "canvas-text" : "canvas-text canvas-halo-label"}
        data-size={el.size}
        data-weight={el.weight}
        x={el.at[0]}
        y={el.at[1]}
        textAnchor={el.align}
        dominantBaseline="central"
        fill={stroke}
      >
        {el.text}
      </text>
    </>
  );
}

function resolveFill(fill: ShapeFill, tone: Tone, prefix: string): string {
  switch (fill) {
    case "soft":
      return toneSoft(tone);
    case "solid":
      return toneColor(tone);
    case "sunken":
      return "var(--sunken)";
    case "hatch":
      return `url(#${prefix}-hatch-${tone})`;
    default:
      return "none";
  }
}

function shapeLabelClass(fill: ShapeFill): string {
  return fill === "solid"
    ? "canvas-shape-label canvas-label-solid"
    : "canvas-shape-label canvas-halo-label";
}

function dash(dashed: boolean): string | undefined {
  return dashed ? "6 4" : undefined;
}
