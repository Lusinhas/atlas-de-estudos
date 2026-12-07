type Pixels = {
  path: string;
  size: number;
};

const grid = 16;

export function PixelIcon({ path, size }: Pixels) {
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
      <path d={path} />
    </svg>
  );
}
