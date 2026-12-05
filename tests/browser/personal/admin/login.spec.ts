import { expect, test } from "@playwright/test";

test("entra na área editorial e persiste duas pistas da mesma questão", async ({
  page,
  context,
}) => {
  let authenticated = false;
  let hints = ["Considere o que muda.", ""];
  const session = {
    admin: { id: "teste", username: "equipe-teste" },
    expiresAt: "2099-12-01",
  };

  await page.route("**/api/admin/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace("/api/admin", "");

    if (path === "/login" && request.method() === "POST") {
      expect(request.postDataJSON()).toEqual({
        username: "equipe-teste",
        password: "local-teste",
      });
      await context.addCookies([
        { name: "atlas_admin_csrf", value: "csrf-de-teste", url: url.origin },
      ]);
      authenticated = true;
      await route.fulfill({ json: session });
      return;
    }

    if (!authenticated) {
      await route.fulfill({
        status: 401,
        json: { error: { message: "Sessão ausente." } },
      });
      return;
    }

    if (path === "/me") {
      await route.fulfill({ json: session });
    } else if (path === "/questions") {
      await route.fulfill({
        json: {
          items: [{ id: "questao-a", number: 3 }],
          total: 1,
          page: 1,
          pageCount: 1,
        },
      });
    } else if (path === "/questions/questao-a") {
      if (request.method() === "PATCH") {
        expect(request.headers()["x-csrf-token"]).toBe("csrf-de-teste");
        hints = request.postDataJSON().metadata.hints;
      }
      await route.fulfill({
        json: { id: "questao-a", number: 3, metadata: { hints } },
      });
    } else {
      await route.fulfill({ status: 404, json: {} });
    }
  });

  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Acesso da equipe" })).toBeVisible();
  await page.getByLabel("Usuário").fill("equipe-teste");
  await page.getByLabel("Senha").fill("local-teste");
  await page.getByRole("button", { name: "Entrar na administração" }).click();
  await page.getByRole("link", { name: "Abrir questões" }).click();
  await page.getByRole("link", { name: "Editar pistas" }).click();
  await expect(page.getByLabel("Pista 1")).toHaveValue("Considere o que muda.");
  await page.getByLabel("Pista 2").fill("Separe os termos semelhantes.");
  await page.getByRole("button", { name: "Salvar pistas" }).click();
  await expect(page.getByText("Pistas salvas.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Pista 2")).toHaveValue("Separe os termos semelhantes.");
});
