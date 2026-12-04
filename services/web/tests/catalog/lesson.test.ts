import { expect, test } from "bun:test";
import { createStaticHandler } from "react-router";

import { loader } from "../../src/pages/learn/course";
import { intercept } from "../render/requests";

test("migrated links redirect to the canonical lesson", async () => {
  const fetcher = intercept(async (input) => {
    const path = String(input);

    if (path === "/api/cursos/sub--fisica--ondas") {
      return new Response(null, { status: 404 });
    }

    expect(path).toBe("/api/aulas/sub--fisica--ondas");

    return Response.json({
      lesson: {
        course: { slug: "fisica" },
        slug: "sub--fisica--ondas",
        urlSlug: "ondas",
      },
    });
  });

  try {
    const handler = createStaticHandler([{ path: "/aulas/:course", loader }]);
    const request = new Request("https://atlas.test/aulas/sub--fisica--ondas");

    const result = await handler.query(request);

    expect(result).toBeInstanceOf(Response);
    expect((result as Response).headers.get("location")).toBe("/aulas/fisica/ondas");
  } finally {
    fetcher.mockRestore();
  }
});
