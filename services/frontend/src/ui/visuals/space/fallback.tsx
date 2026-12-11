import { multiply } from "~/ui/scene/motion";
import {
  type ProjectedLabel,
  projectPoint,
  type SpaceAssembly,
  type SpaceTone,
  type SpaceView,
  spaceDistance,
  spaceLens,
  spacePoseMatrix,
  spaceRig,
} from "./builder";

type FallbackProps = {
  built: SpaceAssembly;
  view: SpaceView;
};

type SvgItem =
  | {
      kind: "line";
      id: number;
      depth: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke: string;
      width: number;
      opacity: number;
    }
  | {
      kind: "circle";
      id: number;
      depth: number;
      cx: number;
      cy: number;
      r: number;
      fill: string;
      stroke: string;
    };

const width = 480;
const height = 300;
const svgAspect = width / height;

export function Fallback({ built, view }: FallbackProps) {
  const mvp = buildMvp(built, view, svgAspect);
  const items: SvgItem[] = [];
  const focal = 1 / Math.tan(spaceRig.field / 2);

  for (const [index, segment] of built.segments.entries()) {
    const a = projectPoint(mvp, segment.from);
    const b = projectPoint(mvp, segment.to);

    if (a.depth <= 0.05 || b.depth <= 0.05) {
      continue;
    }

    items.push({
      kind: "line",
      id: index,
      depth: (a.depth + b.depth) / 2,
      x1: roundCoord((a.x / 100) * width),
      y1: roundCoord((a.y / 100) * height),
      x2: roundCoord((b.x / 100) * width),
      y2: roundCoord((b.y / 100) * height),
      stroke: lineStroke(segment.tone),
      width: segment.weight >= 1 ? 1.8 : 1.25,
      opacity: segment.tone === "wash" ? 0.55 : segment.weight >= 1 ? 0.88 : 0.65,
    });
  }

  for (const [index, sphere] of built.spheres.entries()) {
    const center = projectPoint(mvp, sphere.at);

    if (center.depth <= 0.05) {
      continue;
    }

    const colors = spherePalette(sphere.tone);

    items.push({
      kind: "circle",
      id: index,
      depth: center.depth,
      cx: roundCoord((center.x / 100) * width),
      cy: roundCoord((center.y / 100) * height),
      r: roundCoord(
        Math.max(3, ((sphere.radius * focal) / center.depth) * (height / 2)),
      ),
      fill: colors.fill,
      stroke: colors.stroke,
    });
  }

  items.sort((first, second) => second.depth - first.depth);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      {items.map((item) =>
        item.kind === "line" ? (
          <line
            key={`l-${item.id}`}
            x1={item.x1}
            y1={item.y1}
            x2={item.x2}
            y2={item.y2}
            stroke={item.stroke}
            strokeWidth={item.width}
            strokeOpacity={item.opacity}
            strokeLinecap="round"
          />
        ) : (
          <circle
            key={`c-${item.id}`}
            cx={item.cx}
            cy={item.cy}
            r={item.r}
            fill={item.fill}
            stroke={item.stroke}
            strokeWidth={1.6}
          />
        ),
      )}
    </svg>
  );
}

export function projectFallback(
  built: SpaceAssembly,
  view: SpaceView,
  aspect = svgAspect,
): ProjectedLabel[] {
  if (built.labels.length === 0) {
    return [];
  }

  const mvp = buildMvp(built, view, aspect);

  return built.labels.map((label) => projectPoint(mvp, label.at));
}

function buildMvp(built: SpaceAssembly, view: SpaceView, aspect: number): Float32Array {
  const baseDistance = spaceDistance(aspect, built.shape);
  const lens = spaceLens(baseDistance, aspect, view, built.floor);
  const model = spacePoseMatrix(new Float32Array(16), view, built.floor);

  return multiply(new Float32Array(16), lens.view, model);
}

function lineStroke(tone: SpaceTone): string {
  switch (tone) {
    case "accent":
      return "var(--visual-accent)";
    case "tint":
      return "var(--visual-area)";
    case "wash":
      return "var(--line-strong)";
    default:
      return "var(--text)";
  }
}

function spherePalette(tone: SpaceTone): { fill: string; stroke: string } {
  switch (tone) {
    case "accent":
      return { fill: "var(--visual-accent-soft)", stroke: "var(--visual-accent)" };
    case "tint":
      return { fill: "var(--visual-area-soft)", stroke: "var(--visual-area)" };
    case "wash":
      return { fill: "var(--sunken)", stroke: "var(--line-strong)" };
    case "ink":
      return { fill: "var(--text)", stroke: "var(--text)" };
    default:
      return { fill: "var(--surface)", stroke: "var(--text)" };
  }
}

function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}
