import type SwaggerUI from "swagger-ui";
import { watchAppearance } from "~/ui/appearance";
import { glyph } from "~/ui/glyphs";
import { enhanceMenu } from "~/ui/header/motion";

import { translateViewer } from "./words";

declare const SwaggerUIBundle: typeof SwaggerUI;

type Create = (type: string, props: object, ...children: unknown[]) => unknown;

interface System {
  React: { createElement: Create };
}

const contract = new URL("/api/openapi.json", location.origin);
const hidden = () => null;
const [box, ...paths] = glyph("down");
const turn = `rotate(180 ${box / 2} ${box / 2})`;

watchAppearance();
enhanceMenu();
SwaggerUIBundle({
  dom_id: "#swagger-ui",
  url: contract.href,
  deepLinking: true,
  filter: true,
  docExpansion: "none",
  validatorUrl: "none",
  queryConfigEnabled: false,
  persistAuthorization: false,
  tryItOutEnabled: false,
  supportedSubmitMethods: [],
  plugins: [
    () => ({ components: { authorizeBtn: hidden, authorizeOperationBtn: hidden } }),
    glyphArrows,
  ],
  requestInterceptor(request) {
    if (
      (request.method ?? "GET") !== "GET" ||
      new URL(request.url, contract).href !== contract.href
    ) {
      throw new Error("A documentação consulta apenas o contrato público do Atlas.");
    }

    const credentials = document.documentElement.hasAttribute("data-session")
      ? "same-origin"
      : "omit";

    return { ...request, credentials, redirect: "error" };
  },
});

const root = document.getElementById("swagger-ui");

if (root) {
  translateViewer(root);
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
