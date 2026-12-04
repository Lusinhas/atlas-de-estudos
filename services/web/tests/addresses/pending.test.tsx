import { expect, test } from "bun:test";

import { Problem } from "../../src/pages/missing/error";
import { renderRoute } from "../render/route";
import { essayId } from "./index";

async function failed(path: string, code: string, status = 409) {
  return renderRoute(
    {
      path: "/:collection/:item",
      ErrorBoundary: Problem,
      loader: () => {
        throw Response.json({ code }, { status });
      },
    },
    path,
  );
}

test("pending source transcriptions distinguish questions from writing prompts", async () => {
  for (const [section, material] of [
    ["questoes", "O enunciado"],
    ["redacoes", "A proposta"],
  ] as const) {
    const html = await failed(`/${section}/${essayId}`, "PENDING_TRANSCRIPTION");

    expect(html).toContain("Transcrição em conferência");
    expect(html).toContain(material);
    expect(html).toContain(`href="/${section}"`);
    expect(html).not.toContain("Conteúdo não encontrado");
  }
});

test("unrelated conflicts and genuinely missing content keep distinct feedback", async () => {
  const path = `/questoes/${essayId}`;
  const conflict = await failed(path, "CONFLICT");
  const missing = await failed(path, "NOT_FOUND", 404);

  expect(conflict).toContain("HTTP 409");
  expect(conflict).not.toContain("Tentar novamente");
  expect(missing).toContain("Conteúdo não encontrado");
  expect(missing).not.toContain("Tentar novamente");
});
