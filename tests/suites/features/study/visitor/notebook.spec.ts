import { expect, type Page, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes";
import { enrol } from "~/features/study/support/student";
import { test as signed } from "~/platform/hosting/site";

const note = "Entre para guardar seu progresso no caderno.";
const back = (path: string) =>
  `/?${new URLSearchParams({ acesso: "entrar", next: path })}`;

test("o visitante estuda sem gravar e encontra como entrar em cada página", async ({
  page,
}) => {
  await page.goto(routes.leitura);
  const finish = page.getByRole("region", { name: "Ao terminar" });
  await expect(finish).toContainText(note);
  await expect(
    finish.getByRole("link", { name: "Entrar", exact: true }),
  ).toHaveAttribute("href", back(routes.leitura));
  await expect(finish.getByRole("button", { name: /^Conclu/ })).toHaveCount(0);
  const notes = page.getByRole("region", { name: "Minhas anotações" });
  await expect(notes.getByRole("link", { name: "Entre para anotar" })).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Anotação sobre a aula" }),
  ).toHaveCount(0);

  await pass(page);
  await expect(
    page.getByRole("region", { name: "Resultado da verificação" }),
  ).toContainText(note);
  await expect(
    tabs(page).getByRole("link", { name: "Aula rápida" }),
  ).not.toHaveAttribute("aria-describedby");
  await page.reload();
  await expect(tabs(page).getByRole("link", { name: "Aula rápida" })).toHaveAttribute(
    "aria-describedby",
  );

  await page.goto(routes.biblioteca);
  const library = page.getByRole("region", { name: "Cursos por disciplina" });
  await expect(library.locator(".st-item-cue").first()).toHaveText("Começar");
  await expect(library.getByRole("progressbar")).toHaveCount(0);

  await page.goto(routes.curso);
  const rail = page.getByRole("complementary", { name: "Sobre o curso" });
  await expect(rail).toContainText("Entre para acompanhar seu progresso.");
  await expect(rail.getByRole("progressbar")).toHaveCount(0);

  await page.goto(routes.matematica);
  await expect(page.getByRole("checkbox", { name: /^Concluir:/ })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Medição" })).toContainText(
    "Entre para marcar o que você já fez neste treino.",
  );
  await expect(page.locator(".st-cover .facts dt")).toHaveText([
    "Etapas",
    "Atividades",
  ]);
});

signed(
  "o estudante conectado vê as ações do caderno nas mesmas páginas",
  async ({ page, site }) => {
    await enrol(page, site);
    await page.goto(`${site.origin}${routes.leitura}`);
    const finish = page.getByRole("region", { name: "Ao terminar" });
    await expect(
      finish.getByRole("button", { name: "Concluir sem verificar" }),
    ).toBeEnabled();
    await expect(finish.getByRole("link", { name: "Entrar", exact: true })).toHaveCount(
      0,
    );
    await expect(
      page
        .getByRole("region", { name: "Minhas anotações" })
        .getByRole("textbox", { name: "Anotação sobre a aula" }),
    ).toBeVisible();

    await page.goto(`${site.origin}${routes.curso}`);
    await expect(
      page.getByRole("progressbar", { name: "Aulas concluídas" }),
    ).toBeVisible();
    await page.goto(`${site.origin}${routes.matematica}`);
    await expect(page.getByRole("checkbox", { name: /^Concluir:/ })).toHaveCount(1);
    await expect(
      page.getByRole("progressbar", { name: "Seu progresso" }),
    ).toBeVisible();
  },
);

function tabs(page: Page) {
  return page.getByRole("navigation", { name: "Modos da aula" });
}

async function pass(page: Page) {
  await tabs(page).getByRole("link", { name: "Exercícios" }).click();
  await page.getByRole("button", { name: "Iniciar verificação" }).click();

  for (const [index, value] of [10, 20, 30].entries()) {
    const group = page.getByRole("group", { name: `Questão ${index + 1} de 3` });
    await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
  }

  await page.getByRole("button", { name: "Corrigir respostas" }).click();
}
