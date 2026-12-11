import { formatNumber } from "~/ui/visuals/shared";
import type { CanvasElement, PointAlign, WaveKind } from "./parse";

export type ElementBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type AngleGeometry = {
  strokePath: string;
  fillPath: string;
  labelAt: [number, number];
  right: boolean;
};

export type CurveGeometry = {
  path: string;
  midpoint: [number, number];
  labelAt: [number, number];
};

export type RulerTick = {
  value: number;
  ratio: number;
  kind: "major" | "half" | "minor";
  label?: string;
  at: [number, number];
  tip: [number, number];
  labelAt?: [number, number];
};

export type RulerFrame = {
  bodyPoints: string;
  angleDeg: number;
  rawAngleDeg: number;
  pad: number;
  rightPad: number;
  unitAt: [number, number];
  labelAt: [number, number];
  length: number;
};

export type RulerFrameOptions = {
  lastTickLabel?: string;
  lastTickRatio?: number;
  unit?: string;
};

export type EyeGeometry = {
  lidPath: string;
  irisAt: [number, number];
  irisR: number;
  pupilAt: [number, number];
  pupilR: number;
  tiltDeg: number;
};

export type PointLabelPlacement = {
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
  baseline: "auto" | "central" | "hanging";
};

const rulerPad = 28;

export function polarPoint(
  cx: number,
  cy: number,
  r: number,
  deg: number,
): [number, number] {
  const rad = (deg * Math.PI) / 180;

  return [round(cx + r * Math.cos(rad)), round(cy + r * Math.sin(rad))];
}

export function arcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
  closed = false,
): string {
  const delta = endDeg - startDeg;

  if (r <= 0 || Math.abs(delta) < 1e-6) {
    return "";
  }

  const radius = round(r);

  if (Math.abs(delta) >= 359.999) {
    const p1 = polarPoint(cx, cy, r, startDeg);
    const p2 = polarPoint(cx, cy, r, startDeg + 180);

    return (
      `M ${p1[0]} ${p1[1]} ` +
      `A ${radius} ${radius} 0 1 1 ${p2[0]} ${p2[1]} ` +
      `A ${radius} ${radius} 0 1 1 ${p1[0]} ${p1[1]} Z`
    );
  }

  const start = polarPoint(cx, cy, r, startDeg);
  const end = polarPoint(cx, cy, r, endDeg);
  const largeArc = Math.abs(delta) > 180 ? 1 : 0;
  const sweep = delta > 0 ? 1 : 0;
  const arcSegment = `A ${radius} ${radius} 0 ${largeArc} ${sweep} ${end[0]} ${end[1]}`;

  if (closed) {
    return `M ${round(cx)} ${round(cy)} L ${start[0]} ${start[1]} ${arcSegment} Z`;
  }

  return `M ${start[0]} ${start[1]} ${arcSegment}`;
}

export function arcMidpoint(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): [number, number] {
  const midDeg = startDeg + (endDeg - startDeg) / 2;

  return polarPoint(cx, cy, r, midDeg);
}

export function angleGeometry(
  at: [number, number],
  fromDeg: number,
  toDeg: number,
  r?: number,
  right = false,
): AngleGeometry {
  if (right) {
    const size = r ?? 16;
    const u1 = unitDeg(fromDeg);
    const u2 = unitDeg(toDeg);
    const p1: [number, number] = [
      round(at[0] + u1[0] * size),
      round(at[1] + u1[1] * size),
    ];
    const p2: [number, number] = [
      round(at[0] + u2[0] * size),
      round(at[1] + u2[1] * size),
    ];
    const corner: [number, number] = [
      round(at[0] + (u1[0] + u2[0]) * size),
      round(at[1] + (u1[1] + u2[1]) * size),
    ];
    const bx = u1[0] + u2[0];
    const by = u1[1] + u2[1];
    const blen = Math.hypot(bx, by);
    const dir = blen > 1e-4 ? [bx / blen, by / blen] : unitDeg((fromDeg + toDeg) / 2);
    const dist = size * Math.SQRT2 + 12;

    return {
      strokePath: `M ${p1[0]} ${p1[1]} L ${corner[0]} ${corner[1]} L ${p2[0]} ${p2[1]}`,
      fillPath:
        `M ${round(at[0])} ${round(at[1])} L ${p1[0]} ${p1[1]} ` +
        `L ${corner[0]} ${corner[1]} L ${p2[0]} ${p2[1]} Z`,
      labelAt: [round(at[0] + dir[0] * dist), round(at[1] + dir[1] * dist)],
      right: true,
    };
  }

  const radius = r ?? 26;
  const midDeg = fromDeg + (toDeg - fromDeg) / 2;

  return {
    strokePath: arcPath(at[0], at[1], radius, fromDeg, toDeg, false),
    fillPath: arcPath(at[0], at[1], radius, fromDeg, toDeg, true),
    labelAt: polarPoint(at[0], at[1], radius + 14, midDeg),
    right: false,
  };
}

export function wavePath(
  from: [number, number],
  to: [number, number],
  amplitude = 12,
  cycles = 4,
  kind: WaveKind = "sine",
): string {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);

  if (length < 1e-3) {
    return "";
  }

  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const map = (s: number, n: number): [number, number] => [
    round(from[0] + ux * s + nx * n),
    round(from[1] + uy * s + ny * n),
  ];

  if (kind === "spring") {
    return springPath(length, amplitude, cycles, map);
  }

  return sinePath(length, amplitude, cycles, map);
}

export function curveGeometry(
  from: [number, number],
  control: [number, number],
  to: [number, number],
  control2?: [number, number],
): CurveGeometry {
  if (control2) {
    const path =
      `M ${round(from[0])} ${round(from[1])} ` +
      `C ${round(control[0])} ${round(control[1])}, ` +
      `${round(control2[0])} ${round(control2[1])}, ` +
      `${round(to[0])} ${round(to[1])}`;
    const midX =
      0.125 * from[0] + 0.375 * control[0] + 0.375 * control2[0] + 0.125 * to[0];
    const midY =
      0.125 * from[1] + 0.375 * control[1] + 0.375 * control2[1] + 0.125 * to[1];
    const tx = -from[0] - control[0] + control2[0] + to[0];
    const ty = -from[1] - control[1] + control2[1] + to[1];
    const normal = upwardNormal(tx, ty);

    return {
      path,
      midpoint: [round(midX), round(midY)],
      labelAt: [round(midX + normal[0] * 14), round(midY + normal[1] * 14)],
    };
  }

  const path =
    `M ${round(from[0])} ${round(from[1])} ` +
    `Q ${round(control[0])} ${round(control[1])}, ${round(to[0])} ${round(to[1])}`;
  const midX = 0.25 * from[0] + 0.5 * control[0] + 0.25 * to[0];
  const midY = 0.25 * from[1] + 0.5 * control[1] + 0.25 * to[1];
  const normal = upwardNormal(to[0] - from[0], to[1] - from[1]);

  return {
    path,
    midpoint: [round(midX), round(midY)],
    labelAt: [round(midX + normal[0] * 14), round(midY + normal[1] * 14)],
  };
}

export function rulerTicks(
  from: [number, number],
  to: [number, number],
  min: number,
  max: number,
  step: number,
  minor = 0,
  height = 34,
): RulerTick[] {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  const span = max - min;

  if (length < 1e-3 || span <= 0 || step <= 0) {
    return [];
  }

  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const majorCount = Math.max(1, Math.ceil(span / step));
  const rawSub = minor >= 2 ? Math.min(20, Math.floor(minor)) : 1;
  const subdivisions = majorCount * rawSub > 400 ? 1 : rawSub;
  const safeStep = majorCount > 100 ? span / 100 : step;
  const subStep = safeStep / subdivisions;
  const majorLen = rulerMajorLength(height);
  const halfLen = majorLen * 0.7;
  const minorLen = majorLen * 0.45;
  const numDist = rulerNumberDist(height);
  const ticks: RulerTick[] = [];

  for (let index = 0; index <= 400; index += 1) {
    const rawValue = min + index * subStep;

    if (rawValue > max + span * 1e-6) {
      break;
    }

    const value = cleanZero(Number(Math.min(rawValue, max).toFixed(6)));
    const ratio = clamp((value - min) / span, 0, 1);
    const mod = index % subdivisions;
    const isMajor = mod === 0;
    const isHalf =
      !isMajor &&
      subdivisions >= 4 &&
      subdivisions % 2 === 0 &&
      mod === subdivisions / 2;
    const kind: RulerTick["kind"] = isMajor ? "major" : isHalf ? "half" : "minor";
    const tickLen = isMajor ? majorLen : isHalf ? halfLen : minorLen;
    const x = from[0] + ux * (ratio * length);
    const y = from[1] + uy * (ratio * length);

    ticks.push({
      value,
      ratio,
      kind,
      label: isMajor ? formatNumber(value, 3) : undefined,
      at: [round(x), round(y)],
      tip: [round(x + nx * tickLen), round(y + ny * tickLen)],
      labelAt: isMajor ? [round(x + nx * numDist), round(y + ny * numDist)] : undefined,
    });
  }

  return ticks;
}

export function rulerFrame(
  from: [number, number],
  to: [number, number],
  height = 34,
  options?: RulerFrameOptions,
): RulerFrame {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);

  if (length < 1e-3) {
    return {
      bodyPoints: "",
      angleDeg: 0,
      rawAngleDeg: 0,
      pad: rulerPad,
      rightPad: rulerPad,
      unitAt: from,
      labelAt: from,
      length: 0,
    };
  }

  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const pad = rulerPad;
  const { unitOffset, rightPad } = resolveRulerUnitSpan(length, pad, options);
  const topLeft: [number, number] = [
    round(from[0] - ux * pad),
    round(from[1] - uy * pad),
  ];
  const topRight: [number, number] = [
    round(to[0] + ux * rightPad),
    round(to[1] + uy * rightPad),
  ];
  const bottomRight: [number, number] = [
    round(topRight[0] + nx * height),
    round(topRight[1] + ny * height),
  ];
  const bottomLeft: [number, number] = [
    round(topLeft[0] + nx * height),
    round(topLeft[1] + ny * height),
  ];
  const midX = (from[0] + to[0]) / 2;
  const midY = (from[1] + to[1]) / 2;
  const rawAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const angleDeg =
    rawAngle > 90 ? rawAngle - 180 : rawAngle < -90 ? rawAngle + 180 : rawAngle;
  const numDist = rulerNumberDist(height);
  const captionDist = height + 15;

  return {
    bodyPoints: [topLeft, topRight, bottomRight, bottomLeft]
      .map((pt) => `${pt[0]},${pt[1]}`)
      .join(" "),
    angleDeg: round(angleDeg),
    rawAngleDeg: round(rawAngle),
    pad,
    rightPad,
    unitAt: [
      round(to[0] + ux * unitOffset + nx * numDist),
      round(to[1] + uy * unitOffset + ny * numDist),
    ],
    labelAt: [round(midX + nx * captionDist), round(midY + ny * captionDist)],
    length,
  };
}

function resolveRulerUnitSpan(
  length: number,
  pad: number,
  options?: RulerFrameOptions,
): { unitOffset: number; rightPad: number } {
  if (!options?.unit && !options?.lastTickLabel) {
    return { unitOffset: 16, rightPad: pad };
  }

  const lastTickHalfW = options.lastTickLabel
    ? estimateRulerTextWidth(options.lastTickLabel) / 2
    : 0;
  const unitHalfW = options.unit ? estimateRulerTextWidth(options.unit) / 2 : 0;
  const lastTickAlong = (options.lastTickRatio ?? 1) * length;
  const minUnitAlong = Math.max(
    length + 16,
    lastTickAlong + lastTickHalfW + 10 + unitHalfW,
  );
  const unitOffset = round(minUnitAlong - length);
  const rightPad = options.unit
    ? Math.max(pad, Math.ceil(unitOffset + unitHalfW + 6))
    : Math.max(pad, Math.ceil(lastTickHalfW + 8));

  return { unitOffset, rightPad };
}

function estimateRulerTextWidth(label: string): number {
  let total = 0;

  for (const ch of label) {
    if (ch === " ") {
      total += 3.4;
    } else if ("ilI.,:;!|()·".includes(ch)) {
      total += 4.2;
    } else if ("MWmwOQGDAΩμ".includes(ch)) {
      total += 10.2;
    } else {
      total += 7.6;
    }
  }

  return Math.max(total, label.length * 7.2);
}

export function eyeGeometry(
  at: [number, number],
  size: number,
  lookAt?: [number, number],
): EyeGeometry {
  const r = round(size);
  const h = round(size * 1.15);
  const lidPath = `M ${-r} 0 Q 0 ${-h} ${r} 0 Q 0 ${h} ${-r} 0 Z`;
  const irisR = round(size * 0.35);
  const pupilR = round(size * 0.16);

  if (!lookAt) {
    return {
      lidPath,
      irisAt: [0, 0],
      irisR,
      pupilAt: [0, 0],
      pupilR,
      tiltDeg: 0,
    };
  }

  const dx = lookAt[0] - at[0];
  const dy = lookAt[1] - at[1];
  const dist = Math.hypot(dx, dy);

  if (dist < 1e-3) {
    return {
      lidPath,
      irisAt: [0, 0],
      irisR,
      pupilAt: [0, 0],
      pupilR,
      tiltDeg: 0,
    };
  }

  const ux = dx / dist;
  const uy = dy / dist;
  const tiltDeg = round(clamp(ux * uy * 22, -14, 14));
  const tiltRad = (-tiltDeg * Math.PI) / 180;
  const cos = Math.cos(tiltRad);
  const sin = Math.sin(tiltRad);
  const lx = ux * cos - uy * sin;
  const ly = ux * sin + uy * cos;

  return {
    lidPath,
    irisAt: [round(lx * size * 0.24), round(ly * size * 0.16)],
    irisR,
    pupilAt: [round(lx * size * 0.3), round(ly * size * 0.2)],
    pupilR,
    tiltDeg,
  };
}

export function shortenSegment(
  from: [number, number],
  to: [number, number],
  startTrim: number,
  endTrim: number,
): [[number, number], [number, number]] {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);

  if (length <= startTrim + endTrim + 2) {
    return [from, to];
  }

  const ux = dx / length;
  const uy = dy / length;

  return [
    [round(from[0] + ux * startTrim), round(from[1] + uy * startTrim)],
    [round(to[0] - ux * endTrim), round(to[1] - uy * endTrim)],
  ];
}

export function segmentLabelPoint(
  from: [number, number],
  to: [number, number],
  offset?: [number, number],
  normalDistance = 14,
): [number, number] {
  const midX = (from[0] + to[0]) / 2;
  const midY = (from[1] + to[1]) / 2;

  if (offset) {
    return [round(midX + offset[0]), round(midY + offset[1])];
  }

  const normal = upwardNormal(to[0] - from[0], to[1] - from[1]);

  return [
    round(midX + normal[0] * normalDistance),
    round(midY + normal[1] * normalDistance),
  ];
}

export function polygonCentroid(
  points: ReadonlyArray<[number, number]>,
): [number, number] {
  if (points.length === 0) {
    return [0, 0];
  }

  let doubleArea = 0;
  let cx = 0;
  let cy = 0;

  for (let index = 0; index < points.length; index += 1) {
    const [x0, y0] = points[index];
    const [x1, y1] = points[(index + 1) % points.length];
    const cross = x0 * y1 - x1 * y0;

    doubleArea += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }

  if (Math.abs(doubleArea) < 1e-4) {
    const avgX = points.reduce((sum, pt) => sum + pt[0], 0) / points.length;
    const avgY = points.reduce((sum, pt) => sum + pt[1], 0) / points.length;

    return [round(avgX), round(avgY)];
  }

  return [round(cx / (3 * doubleArea)), round(cy / (3 * doubleArea))];
}

export function pointLabelPlacement(
  at: [number, number],
  r: number,
  align: PointAlign,
): PointLabelPlacement {
  const gap = r + 9;

  switch (align) {
    case "bottom":
      return {
        x: round(at[0]),
        y: round(at[1] + gap),
        anchor: "middle",
        baseline: "hanging",
      };
    case "left":
      return {
        x: round(at[0] - gap),
        y: round(at[1]),
        anchor: "end",
        baseline: "central",
      };
    case "right":
      return {
        x: round(at[0] + gap),
        y: round(at[1]),
        anchor: "start",
        baseline: "central",
      };
    default:
      return {
        x: round(at[0]),
        y: round(at[1] - gap),
        anchor: "middle",
        baseline: "auto",
      };
  }
}

export function elementBounds(
  el: CanvasElement,
  canvasWidth: number,
  canvasHeight: number,
): ElementBounds {
  const raw = rawBounds(el);
  const minSize = 24;
  const cx = raw.x + raw.width / 2;
  const cy = raw.y + raw.height / 2;
  const width = Math.min(canvasWidth, Math.max(minSize, raw.width));
  const height = Math.min(canvasHeight, Math.max(minSize, raw.height));
  const x = clamp(cx - width / 2, 0, Math.max(0, canvasWidth - width));
  const y = clamp(cy - height / 2, 0, Math.max(0, canvasHeight - height));

  return {
    x: round(x),
    y: round(y),
    width: round(width),
    height: round(height),
  };
}

function rawBounds(el: CanvasElement): ElementBounds {
  switch (el.type) {
    case "rect":
      return { x: el.x, y: el.y, width: el.width, height: el.height };
    case "circle":
      return {
        x: el.cx - el.r,
        y: el.cy - el.r,
        width: el.r * 2,
        height: el.r * 2,
      };
    case "ellipse":
      return {
        x: el.cx - el.rx,
        y: el.cy - el.ry,
        width: el.rx * 2,
        height: el.ry * 2,
      };
    case "polygon":
      return pointsBounds(el.points, 4);
    case "line":
    case "arrow":
    case "doubleArrow":
      return pointsBounds([el.from, el.to], 10);
    case "arc": {
      const samples: [number, number][] = el.fill === "soft" ? [[el.cx, el.cy]] : [];

      for (let step = 0; step <= 8; step += 1) {
        const deg = el.startDeg + ((el.endDeg - el.startDeg) * step) / 8;

        samples.push(polarPoint(el.cx, el.cy, el.r, deg));
      }

      return pointsBounds(samples, 6);
    }
    case "angle": {
      const radius = el.r ?? (el.right ? 16 : 26);
      const midDeg = el.fromDeg + (el.toDeg - el.fromDeg) / 2;

      return pointsBounds(
        [
          el.at,
          polarPoint(el.at[0], el.at[1], radius, el.fromDeg),
          polarPoint(el.at[0], el.at[1], radius, el.toDeg),
          polarPoint(el.at[0], el.at[1], radius, midDeg),
        ],
        6,
      );
    }
    case "curve":
      return pointsBounds(
        el.control2
          ? [el.from, el.control, el.control2, el.to]
          : [el.from, el.control, el.to],
        8,
      );
    case "wave":
      return pointsBounds([el.from, el.to], el.amplitude + 6);
    case "ruler": {
      const dx = el.to[0] - el.from[0];
      const dy = el.to[1] - el.from[1];
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const topLeft: [number, number] = [
        el.from[0] - ux * rulerPad,
        el.from[1] - uy * rulerPad,
      ];
      const topRight: [number, number] = [
        el.to[0] + ux * rulerPad,
        el.to[1] + uy * rulerPad,
      ];

      return pointsBounds(
        [
          topLeft,
          topRight,
          [topRight[0] + nx * el.height, topRight[1] + ny * el.height],
          [topLeft[0] + nx * el.height, topLeft[1] + ny * el.height],
        ],
        4,
      );
    }
    case "point": {
      const size = Math.max(24, el.r * 2 + 12);

      return {
        x: el.at[0] - size / 2,
        y: el.at[1] - size / 2,
        width: size,
        height: size,
      };
    }
    case "eye": {
      const span = Math.max(28, el.size * 2 + 8);

      return {
        x: el.at[0] - span / 2,
        y: el.at[1] - span / 2,
        width: span,
        height: span,
      };
    }
    case "text": {
      const charW = el.size === "lg" ? 8.6 : el.size === "sm" ? 6.4 : 7.4;
      const boxH = el.size === "lg" ? 28 : el.size === "sm" ? 24 : 26;
      const padX = 8;
      const boxW = Math.max(28, el.text.length * charW + padX * 2);
      const x =
        el.align === "start"
          ? el.at[0] - padX
          : el.align === "end"
            ? el.at[0] - boxW + padX
            : el.at[0] - boxW / 2;

      return { x, y: el.at[1] - boxH / 2, width: boxW, height: boxH };
    }
  }
}

function pointsBounds(
  points: ReadonlyArray<[number, number]>,
  pad: number,
): ElementBounds {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const [x, y] of points) {
    if (x < minX) {
      minX = x;
    }

    if (y < minY) {
      minY = y;
    }

    if (x > maxX) {
      maxX = x;
    }

    if (y > maxY) {
      maxY = y;
    }
  }

  return {
    x: minX - pad,
    y: minY - pad,
    width: maxX - minX + pad * 2,
    height: maxY - minY + pad * 2,
  };
}

function sinePath(
  length: number,
  amplitude: number,
  cycles: number,
  map: (s: number, n: number) => [number, number],
): string {
  const samples = Math.max(24, Math.min(480, Math.ceil(cycles * 24)));
  const commands: string[] = [];

  for (let index = 0; index <= samples; index += 1) {
    const t = index / samples;
    const s = t * length;
    const n = -Math.sin(t * cycles * Math.PI * 2) * amplitude;
    const [x, y] = map(s, n);

    commands.push(index === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
  }

  return commands.join(" ");
}

function springPath(
  length: number,
  amplitude: number,
  cycles: number,
  map: (s: number, n: number) => [number, number],
): string {
  const coils = Math.max(1, Math.min(30, Math.round(cycles)));
  const lead = Math.min(length * 0.12, 16);
  const body = length - lead * 2;
  const halfSteps = coils * 2;
  const start = map(0, 0);
  const leadStart = map(lead, 0);
  const leadEnd = map(length - lead, 0);
  const end = map(length, 0);
  const vertices: [number, number][] = [leadStart];

  for (let step = 0; step < halfSteps; step += 1) {
    const s = lead + ((step + 0.5) / halfSteps) * body;
    const side = step % 2 === 0 ? -amplitude : amplitude;

    vertices.push(map(s, side));
  }

  vertices.push(leadEnd);

  const commands: string[] = [
    `M ${start[0]} ${start[1]}`,
    `L ${leadStart[0]} ${leadStart[1]}`,
  ];
  const bend = 0.2;

  for (let index = 1; index < vertices.length - 1; index += 1) {
    const prev = vertices[index - 1];
    const curr = vertices[index];
    const next = vertices[index + 1];
    const prevBend = index === 1 ? bend * 2 : bend;
    const nextBend = index === vertices.length - 2 ? bend * 2 : bend;
    const before = lerpPoint(curr, prev, prevBend);
    const after = lerpPoint(curr, next, nextBend);

    commands.push(
      `L ${before[0]} ${before[1]} Q ${curr[0]} ${curr[1]} ${after[0]} ${after[1]}`,
    );
  }

  commands.push(`L ${leadEnd[0]} ${leadEnd[1]}`, `L ${end[0]} ${end[1]}`);

  return commands.join(" ");
}

function lerpPoint(
  from: [number, number],
  to: [number, number],
  t: number,
): [number, number] {
  return [
    round(from[0] + (to[0] - from[0]) * t),
    round(from[1] + (to[1] - from[1]) * t),
  ];
}

function upwardNormal(dx: number, dy: number): [number, number] {
  const length = Math.hypot(dx, dy);

  if (length < 1e-4) {
    return [0, -1];
  }

  let nx = -dy / length;
  let ny = dx / length;

  if (ny > 0.15 || (Math.abs(ny) <= 0.15 && nx < 0)) {
    nx = -nx;
    ny = -ny;
  }

  return [nx, ny];
}

function unitDeg(deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;

  return [Math.cos(rad), Math.sin(rad)];
}

function rulerMajorLength(height: number): number {
  return Math.min(height * 0.38, 14);
}

function rulerNumberDist(height: number): number {
  return Math.max(rulerMajorLength(height) + 7, height - 11);
}

function cleanZero(value: number): number {
  return Math.abs(value) < 1e-10 ? 0 : value;
}

function round(value: number): number {
  return cleanZero(Number(value.toFixed(2)));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
