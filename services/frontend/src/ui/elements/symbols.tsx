import { glyphs } from "~/ui/glyphs";

type Drawing = {
  stroke: string;
  size: number;
  compact?: string;
  weight?: number;
};

type Pixels = {
  path: string;
  size: number;
  compact?: string;
};

const grid = 16;
const glyphPaths = new Set(Object.values(glyphs));

export const artwork: Record<string, string> = glyphs;
export const strokes = artwork;

export function PixelIcon({ path, size, compact }: Pixels) {
  const side = Math.max(1, Math.round(size / grid)) * grid;

  return (
    <svg
      width={side}
      height={side}
      viewBox={`0 0 ${grid} ${grid}`}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path className={compact && "wide-stroke"} d={path} />
      {compact && <path className="compact-stroke" d={compact} />}
    </svg>
  );
}

export function DrawIcon({ stroke, size, compact, weight = 1.7 }: Drawing) {
  if (glyphPaths.has(stroke)) {
    return <PixelIcon path={stroke} size={size} compact={compact} />;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path className={compact && "wide-stroke"} d={stroke} />
      {compact && <path className="compact-stroke" d={compact} />}
    </svg>
  );
}
