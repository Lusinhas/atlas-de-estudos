type Pixels = {
  path: string;
  size: number;
  compact?: string;
};

const grid = 16;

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
