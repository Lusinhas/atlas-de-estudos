import { expect, test } from "../../inputs/browser";
import { questionId } from "./packet";

test("um erro oferece revisão no caderno para o segundo, sétimo e décimo quarto dias", async ({
  page,
}) => {
  const question = { id: questionId, board: "Unesp", year: 2027, number: 1 };
  const skill = { skill: "fracoes", title: "Frações", questions: [question] };
  await page.route("/api/revisoes", (route) =>
    route.fulfill({ json: { items: [skill] } }),
  );
  await page.goto(`/questoes/${questionId}`);
  const schedule = page.getByRole("button", { name: "Agendar revisão de frações" });
  await expect(schedule).toHaveCount(0);
  await page.getByRole("radio", { name: /Quilograma/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await schedule.click();
  await page.getByRole("link", { name: "Abrir revisão agendada" }).click();
  await expect(page.getByRole("heading", { name: "Revisão espaçada" })).toBeVisible();

  const calendar = page.getByRole("article").filter({
    has: page.getByRole("heading", { name: "Frações", exact: true }),
  });
  await expect(calendar.getByRole("listitem")).toHaveText([
    /2º dia · A fazer$/,
    /7º dia · A fazer$/,
    /14º dia · A fazer$/,
  ]);
  await page.getByRole("button", { name: "Consultar revisões de hoje" }).click();
  await expect(page.getByText("Nenhuma revisão vence hoje.")).toBeVisible();
  await page.reload();
  const source = calendar.getByRole("link", {
    name: "Ver questão que originou a revisão",
  });
  await expect(source).toHaveAttribute("href", `/questoes/${questionId}`);
  await source.click();
  await expect(page.getByRole("radio", { name: /Quilograma/ })).toBeChecked();
  await expect(schedule).toHaveCount(0);
});
