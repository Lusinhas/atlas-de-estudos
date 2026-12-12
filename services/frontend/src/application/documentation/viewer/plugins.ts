import { glyph } from "~/ui/glyphs";

type Create = (type: string, props: object, ...children: unknown[]) => unknown;
type Render = (props: object) => unknown;

interface System {
  React: { createElement: Create };
}

interface Host {
  type: string;
  props: { children?: unknown };
}

const hidden = () => null;
const [box, ...paths] = glyph("down");
const turn = `rotate(180 ${box / 2} ${box / 2})`;

export const viewerPlugins = [hiddenAuthorization, glyphArrows, contractTitle];

function hiddenAuthorization() {
  return { components: { authorizeBtn: hidden, authorizeOperationBtn: hidden } };
}

function glyphArrows({ React }: System) {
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

function contractTitle({ React }: System) {
  return {
    wrapComponents: {
      OAS31Info: (Original: Render) => (props: object) =>
        demoted(React.createElement, Original(props)),
    },
  };
}

function demoted(create: Create, node: unknown): unknown {
  if (!host(node)) {
    return node;
  }

  const { children, ...props } = node.props;
  const type = node.type === "h1" ? "h2" : node.type;
  const items = [children].flat().map((child) => demoted(create, child));

  return create(type, props, ...items);
}

function host(node: unknown): node is Host {
  return (
    typeof node === "object" &&
    node !== null &&
    typeof (node as Partial<Host>).type === "string"
  );
}
