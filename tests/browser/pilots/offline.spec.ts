import { expect, test } from "../../inputs/browser";
import { download, questionId } from "./index";

test("a questão respondida sem rede abre com a mesma resposta no caderno", async ({
  page,
  context,
}) => {
  const id = await download(page);
  const reader = await context.newPage();
  await context.setOffline(true);

  const library = await reader.goto("/caderno");
  expect(library?.fromServiceWorker()).toBe(true);
  await expect(reader.getByRole("heading", { name: "Aulas baixadas" })).toBeVisible();
  await reader.getByRole("link", { name: "Escala dos mapas" }).click();
  await expect(reader).toHaveURL((url) => url.searchParams.get("aula") === id);
  const article = reader.getByRole("article").filter({
    has: reader.getByRole("heading", { level: 1, name: "Escala dos mapas" }),
  });
  const image = article.getByRole("img", { name: "Escala de exemplo" });
  await image.scrollIntoViewIfNeeded();
  await expect
    .poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBe(100);

  const practice = reader.getByRole("region", { name: "Questões da aula" });
  await expect(practice.getByRole("article")).toHaveCount(5);
  const first = practice.getByRole("article").filter({
    has: reader.getByRole("heading", { name: /Questão 1$/ }),
  });
  const diagram = first.getByRole("img", { name: "Escala usada no enunciado" });
  await diagram.scrollIntoViewIfNeeded();
  await expect
    .poll(() => diagram.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBe(100);
  const choice = first.getByRole("radio", { name: /Quilômetro/ });
  await choice.check();
  await first.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(first.getByRole("status")).toContainText(
    /salva no caderno|recuperada do seu caderno/i,
  );
  await first.getByText("Conferir resolução", { exact: true }).click();
  await expect(
    first.getByText("O quilômetro mede comprimentos.", { exact: true }),
  ).toBeVisible();

  const reopened = await reader.reload();
  expect(reopened?.fromServiceWorker()).toBe(true);
  await expect(choice).toBeChecked();
  await expect(first.getByRole("status")).toContainText("Resposta recuperada");

  await context.setOffline(false);
  await reader.goto("/caderno");
  await reader
    .getByRole("combobox", { name: "Coleção", exact: true })
    .selectOption({ label: "Respostas" });
  await expect(reader.getByText("Alternativa B", { exact: true })).toBeVisible();
  await reader.getByRole("link", { name: "Abrir conteúdo" }).click();
  await expect(reader).toHaveURL((url) => url.pathname === `/questoes/${questionId}`);
  await expect(reader.getByRole("radio", { name: /Quilômetro/ })).toBeChecked();
});
