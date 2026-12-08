import type SwaggerUI from "swagger-ui";
import { watchAppearance } from "~/ui/appearance";
import { enhanceMenu } from "~/ui/header/motion";

import { glyphArrows } from "./arrows";

declare const SwaggerUIBundle: typeof SwaggerUI;

const contract = new URL("/api/openapi.json", location.origin);
const hidden = () => null;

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
