import { expect, test } from "@playwright/test";
import { observeAction } from "~/appearance/movement";
import { requireAvailable } from "./availability";

test("classifica uma tela de indisponibilidade com HTTP 200 e arquiva o PNG", async ({
  page,
}, info) => {
  const origin = "http://127.0.0.1:19049";
  await page.route(`${origin}/`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html; charset=utf-8",
      body: "<main><h1>O acervo está indisponível</h1></main>",
    }),
  );
  const response = await page.goto(origin);
  expect(response?.status()).toBe(200);
  const output = info.outputPath("falhas");
  await expect(requireAvailable(page, output)).rejects.toThrow(
    /Execução indisponível em \/.*PNG:.*\.png/,
  );
});

test("conserva o quadro de erro de aplicação que desaparece durante a ação", async ({
  page,
}, info) => {
  await page.setContent(`
    <button>Ativar</button>
    <main><h1>Início</h1></main>
    <script>
      document.querySelector("button").onclick=()=>{
        const heading=document.querySelector("h1");
        setTimeout(()=>heading.textContent="O acervo está indisponível",48);
        setTimeout(()=>heading.textContent="Início",120);
      };
    </script>`);
  const trace = await observeAction(
    page,
    () => page.getByRole("button").click(),
    false,
    true,
  );
  await expect(page.getByRole("heading", { name: "Início" })).toBeVisible();
  await expect(
    requireAvailable(page, info.outputPath("falhas"), trace),
  ).rejects.toThrow(/Execução indisponível .*PNG:.*\.png/);
});
