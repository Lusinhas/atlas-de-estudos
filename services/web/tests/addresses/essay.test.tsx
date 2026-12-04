import { expect, test } from "bun:test";
import { loader } from "../../src/pages/writing/prompt";
import Prompt from "../../src/pages/writing/prompt/screen";
import Prompts from "../../src/pages/writing/prompts/screen";
import { intercept } from "../render/requests";
import { renderRoute } from "../render/route";
import { essayId } from "./index";

const slug = "famema-2027-etapa-unica-prova-iii-redacao-redacao-1";
const title = "O Brasil ainda é o país do futebol?";

test("shared writing slugs redirect while the permanent ID renders the draft", async () => {
  const route = { path: "/redacoes/:slug", loader, Component: Prompt };
  const fetch = intercept(async () =>
    Response.json({
      essay: { id: essayId, slug, title, context: [], year: 2027 },
      assets: [],
    }),
  );

  try {
    const alias = await renderRoute(route, `/redacoes/${slug}?origem=prova`).catch(
      (error: unknown) => error,
    );
    const canonical = await renderRoute(route, `/redacoes/${essayId}`);

    expect(alias).toBeInstanceOf(Response);
    expect((alias as Response).status).toBe(308);
    expect((alias as Response).headers.get("location")).toBe(
      `/redacoes/${essayId}?origem=prova`,
    );
    expect(canonical).toContain(title);
    expect(canonical).toContain(`href="/redacoes/${essayId}#rascunho"`);
    expect(canonical).toContain("Salvar rascunho");
  } finally {
    fetch.mockRestore();
  }
});

test("the catalog and reader omit editorial subtitles and retain the original prompt", async () => {
  const theme = "Nota editorial de catalogação";
  const command = "Discuta o papel do esporte na cultura brasileira.";
  const essay = {
    id: essayId,
    slug,
    title,
    year: 2027,
    theme,
    context: [{ type: "paragraph", role: "question", text: command }],
  };
  const list = await renderRoute(
    {
      path: "/redacoes",
      Component: Prompts,
      loader: () => ({
        prompts: { items: [essay], total: 1, page: 1, pageSize: 18 },
        institutions: [],
        counts: { prompts: 1, models: 0, repertoires: 0 },
      }),
    },
    "/redacoes",
  );
  const detail = await renderRoute(
    {
      path: "/redacoes/:slug",
      Component: Prompt,
      loader: () => ({ essay, assets: [] }),
    },
    `/redacoes/${essayId}`,
  );

  expect(list).toContain(title);
  expect(list).not.toContain(theme);
  expect(detail).not.toContain(theme);
  expect(detail).toContain("Orientação de escrita");
  expect(detail).toContain(command);
});
