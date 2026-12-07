import { glyphs } from "~/ui/glyphs";

type Create = (type: string, props: object, ...children: unknown[]) => unknown;

interface System {
  React: { createElement: Create };
}

const grid = 16;
const turn = `rotate(180 ${grid / 2} ${grid / 2})`;

export function pixelArrows({ React }: System) {
  return {
    components: {
      ArrowDownIcon: arrow(React.createElement, false),
      ArrowUpIcon: arrow(React.createElement, true),
    },
  };
}

function arrow(create: Create, up: boolean) {
  return ({ className }: { className?: string }) =>
    create(
      "svg",
      {
        className,
        width: grid,
        height: grid,
        viewBox: `0 0 ${grid} ${grid}`,
        fill: "currentColor",
        shapeRendering: "crispEdges",
        "aria-hidden": "true",
        focusable: "false",
      },
      create("path", { d: glyphs.down, transform: up ? turn : undefined }),
    );
}
