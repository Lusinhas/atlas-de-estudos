import { expect, test } from "bun:test";
import { createMemoryRouter, createStaticHandler } from "react-router";

import { clientLoader, loader } from "../../src/pages/learn/legacy";
import { readingDestination } from "../../src/pages/learn/legacy/screen";

const path = "/aulas/estrategias-de-prova/:lesson?";
const routes = [
  { path: "/" },
  { path, loader: clientLoader },
  { path: "/treinos/estrategias/:lesson?" },
];

test("browser aliases transfer the real router fragment and replace the transient entry", async () => {
  const router = createMemoryRouter(routes, { initialEntries: ["/"] });

  try {
    for (const suffix of ["", "/ler-o-comando"]) {
      const tail = "?modo=exemplos#conceito";
      await router.navigate(`/aulas/estrategias-de-prova${suffix}${tail}`);
      const address = readingDestination(router.state.location);

      await router.navigate(address, { replace: true });

      expect(router.state.location.pathname).toBe(`/treinos/estrategias${suffix}`);
      expect(router.state.location.search + router.state.location.hash).toBe(tail);
      await router.navigate(-1);
      expect(router.state.location.pathname).toBe("/");
    }
  } finally {
    router.dispose();
  }
});

test("direct HTTP requests still redirect without JavaScript", async () => {
  const handler = createStaticHandler([{ path, loader }]);
  const response = await handler.query(
    new Request(
      "https://atlas.test/aulas/estrategias-de-prova/ler-o-comando?modo=teoria",
    ),
  );

  expect(response).toBeInstanceOf(Response);
  expect((response as Response).status).toBe(308);
  expect((response as Response).headers.get("location")).toBe(
    "/treinos/estrategias/ler-o-comando?modo=teoria",
  );
});
