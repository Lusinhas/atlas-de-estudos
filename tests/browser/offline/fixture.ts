import type { Page } from "@playwright/test";

const image = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jIwAAAABJRU5ErkJggg==",
  "base64",
);
const course = { id: "curso-local", slug: "matematica", title: "Matemática" };
const record = {
  id: "aula-local",
  title: "Proporções na prática",
  urlSlug: "proporcoes",
};
const paragraphs = (text: string) => [{ type: "paragraph", text }];
const asset = {
  id: "offline-image",
  key: "media/figura-offline.png",
  url: "/api/assets/media/figura-offline.png",
  bytes: image.length,
  alt: "Figura local da aula",
};

export async function mockOffline(page: Page, options: { failMedia?: boolean } = {}) {
  await page.route("**/api/offline", (route) =>
    route.fulfill({ json: { items: [record] } }),
  );
  await page.route("**/api/offline/aula-local", (route) =>
    route.fulfill({ json: packageData() }),
  );
  await page.route(`**${asset.url}`, (route) =>
    route.fulfill(
      options.failMedia ? { status: 404 } : { contentType: "image/png", body: image },
    ),
  );
}

export function packageData(url = asset.url) {
  return {
    lesson: {
      lesson: {
        ...record,
        course,
        content: [
          ...paragraphs("Compare grandezas proporcionais."),
          { type: "figure", asset: { key: asset.key } },
        ],
      },
      assets: [{ ...asset, url }],
    },
    questions: Array.from({ length: 5 }, (_, index) => ({
      id: `questao-local-${index + 1}`,
      statement: paragraphs(`Enunciado da questão ${index + 1}.`),
      choices: [
        { id: "a", letter: "A", content: paragraphs("Primeira alternativa.") },
        { id: "b", letter: "B", content: paragraphs("Segunda alternativa.") },
      ],
      answer: "A",
      solution: { steps: paragraphs("Compare as duas grandezas.") },
    })),
  };
}
