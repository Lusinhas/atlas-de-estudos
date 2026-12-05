import { expect, test } from "bun:test";
import worker from "~/application/server";
import { packageNotice } from "../../scripts/notices/packages";
import { bindings, request } from "./requests";

test("os avisos podem ser lidos com o backend indisponível", async () => {
  const files = [
    "/licenses.txt",
    "/math/fonts/OFL.txt",
    "/fonts/inter/OFL.txt",
    "/fonts/incisa/OFL.txt",
    "/art/credits.txt",
  ];
  const env = {
    ...bindings,
    ASSETS: {
      fetch: async (input: Request) => new Response(new URL(input.url).pathname),
    },
  };

  for (const path of files) {
    const response = await worker.fetch(request(path), env);
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(path);
  }
});

test("a distribuição inclui os textos MIT de Feather e dos plugins de fórmulas", async () => {
  const icons = await packageNotice("node_modules/lucide-react");
  expect(icons.texts.join("\n")).toContain("Lucide Contributors");
  expect(icons.texts.join("\n")).toContain("2013-2023 Cole Bemis");

  for (const name of ["remark-math", "rehype-katex"]) {
    const plugin = await packageNotice(`node_modules/${name}`);
    expect(plugin.texts.join("\n")).toContain("Junyoung Choi");
  }
});
