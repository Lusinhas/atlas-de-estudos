import { glyph } from "~/ui/glyphs";

type Create = (type: string, props: object, ...children: unknown[]) => unknown;

interface System {
  React: { createElement: Create };
}

const [box, ...paths] = glyph("down");
const turn = `rotate(180 ${box / 2} ${box / 2})`;

export function glyphArrows({ React }: System) {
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
        width: 16,
        height: 16,
        viewBox: `0 0 ${box} ${box}`,
        fill: "currentColor",
        "aria-hidden": "true",
        focusable: "false",
      },
      ...paths.map((d) =>
        create("path", { d, key: d, transform: up ? turn : undefined }),
      ),
    );
}
